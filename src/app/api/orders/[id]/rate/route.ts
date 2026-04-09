import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { orders, ratings } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSession } from "@/lib/auth";

const rateSchema = z.object({
  rating: z.number().int().min(1).max(5),
  review: z.string().max(500).optional(),
});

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
    const result = rateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Verify the order belongs to this buyer and is completed
    const [order] = await db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.buyerId, session.userId),
          eq(orders.status, "completed")
        )
      )
      .limit(1);

    if (!order) {
      return NextResponse.json(
        { error: "Order not found or not eligible for rating" },
        { status: 404 }
      );
    }

    // Check if rating already exists
    const [existingRating] = await db
      .select()
      .from(ratings)
      .where(eq(ratings.orderId, orderId))
      .limit(1);

    if (existingRating) {
      return NextResponse.json(
        { error: "You have already rated this order" },
        { status: 400 }
      );
    }

    // Create rating
    const [newRating] = await db
      .insert(ratings)
      .values({
        orderId,
        buyerId: session.userId,
        sellerId: order.sellerId,
        rating: result.data.rating,
        review: result.data.review?.trim() || null,
      })
      .returning();

    return NextResponse.json({ rating: newRating }, { status: 201 });
  } catch (error) {
    console.error("Submit rating error:", error);
    return NextResponse.json(
      { error: "Failed to submit rating" },
      { status: 500 }
    );
  }
}
