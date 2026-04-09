import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, listings, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { alias } from "drizzle-orm/pg-core";

// GET /api/orders/seller — Get seller's incoming orders
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const buyers = alias(users, "buyers");

    const results = await db
      .select({
        id: orders.id,
        buyerId: orders.buyerId,
        sellerId: orders.sellerId,
        listingId: orders.listingId,
        quantity: orders.quantity,
        selectedTimeSlot: orders.selectedTimeSlot,
        campusZone: orders.campusZone,
        status: orders.status,
        createdAt: orders.createdAt,
        listingName: listings.name,
        listingPrice: listings.price,
        listingImageUrl: listings.imageUrl,
        buyerName: buyers.name,
        buyerEmail: buyers.email,
      })
      .from(orders)
      .innerJoin(listings, eq(orders.listingId, listings.id))
      .innerJoin(buyers, eq(orders.buyerId, buyers.id))
      .where(eq(orders.sellerId, session.userId))
      .orderBy(desc(orders.createdAt));

    return NextResponse.json({ orders: results });
  } catch (error) {
    console.error("Get seller orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
