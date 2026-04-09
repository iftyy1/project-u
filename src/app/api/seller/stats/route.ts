import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, listings, ratings } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sellerId = session.userId;

    // Active listings count
    const [listingsResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(listings)
      .where(and(eq(listings.sellerId, sellerId), eq(listings.isActive, true)));

    // Order stats
    const ordersStats = await db
      .select({
        status: orders.status,
        revenue: sql<number>`sum((${orders.quantity} * ${listings.price}))::float`,
        count: sql<number>`count(*)::int`,
      })
      .from(orders)
      .innerJoin(listings, eq(orders.listingId, listings.id))
      .where(eq(orders.sellerId, sellerId))
      .groupBy(orders.status);

    // Rating stats
    const [ratingResult] = await db
      .select({
        average: sql<number>`avg(${ratings.rating})::float`,
        count: sql<number>`count(*)::int`,
      })
      .from(ratings)
      .where(eq(ratings.sellerId, sellerId));

    let pendingCount = 0;
    let completedCount = 0;
    let totalRevenue = 0;

    for (const stat of ordersStats) {
      if (
        ["payment_submitted", "payment_verified", "preparing", "delivered"].includes(
          stat.status
        )
      ) {
        pendingCount += stat.count;
      }
      if (stat.status === "completed") {
        completedCount += stat.count;
        // Only count completed (or verified) revenue for total? Typically completed.
        totalRevenue += stat.revenue || 0;
      }
    }

    return NextResponse.json({
      activeListings: listingsResult.count || 0,
      pendingOrders: pendingCount,
      completedOrders: completedCount,
      totalRevenue: totalRevenue || 0,
      averageRating: ratingResult.average ? Math.round(ratingResult.average * 10) / 10 : null,
      ratingCount: ratingResult.count || 0,
    });
  } catch (error) {
    console.error("Seller stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
