import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, listings } from "@/db/schema";
import { eq, and, notInArray, or } from "drizzle-orm";
import { getSession } from "@/lib/auth";

type OrderStatus = "pending_payment" | "payment_submitted" | "payment_verified" | "preparing" | "delivered" | "completed" | "rejected";

// GET /api/orders/active — Get current user's active order IDs + listing names
// Used by the global chat notification listener
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const closedStatuses: OrderStatus[] = ["completed", "rejected"];

    const results = await db
      .select({
        id: orders.id,
        listingName: listings.name,
        buyerId: orders.buyerId,
        sellerId: orders.sellerId,
      })
      .from(orders)
      .innerJoin(listings, eq(orders.listingId, listings.id))
      .where(
        and(
          or(
            eq(orders.buyerId, session.userId),
            eq(orders.sellerId, session.userId)
          ),
          notInArray(orders.status, closedStatuses)
        )
      );

    return NextResponse.json({ orders: results });
  } catch (error) {
    console.error("Get active orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch active orders" },
      { status: 500 }
    );
  }
}
