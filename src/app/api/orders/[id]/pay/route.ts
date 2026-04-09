import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { orders, payments } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSession } from "@/lib/auth";

const paymentSchema = z.object({
  transactionId: z
    .string()
    .min(5, "Transaction ID must be at least 5 characters")
    .max(50),
});

// POST /api/orders/[id]/pay — Submit bKash payment
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const orderId = parseInt(id, 10);
    if (isNaN(orderId)) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    const body = await request.json();
    const result = paymentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Verify the order belongs to this buyer and is pending payment
    const [order] = await db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.buyerId, session.userId),
          eq(orders.status, "pending_payment")
        )
      )
      .limit(1);

    if (!order) {
      return NextResponse.json(
        { error: "Order not found or payment already submitted" },
        { status: 404 }
      );
    }

    // Create payment record
    const [payment] = await db
      .insert(payments)
      .values({
        orderId,
        transactionId: result.data.transactionId,
      })
      .returning();

    // Update order status
    await db
      .update(orders)
      .set({ status: "payment_submitted" })
      .where(eq(orders.id, orderId));

    return NextResponse.json({ payment }, { status: 201 });
  } catch (error) {
    console.error("Submit payment error:", error);
    return NextResponse.json(
      { error: "Failed to submit payment" },
      { status: 500 }
    );
  }
}
