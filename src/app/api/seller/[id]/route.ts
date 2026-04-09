import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, listings, ratings } from "@/db/schema";
import { eq, desc, sql, and } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: sellerIdString } = await params;
    const sellerId = parseInt(sellerIdString);

    if (isNaN(sellerId)) {
      return NextResponse.json({ error: "Invalid seller ID" }, { status: 400 });
    }

    // Check if user exists and is a valid seller
    const sellerInfo = await db
      .select({
        id: users.id,
        name: users.name,
        universityName: users.universityName,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, sellerId))
      .limit(1);

    if (sellerInfo.length === 0) {
      return NextResponse.json({ error: "Seller not found" }, { status: 404 });
    }

    // Get Active Listings
    const sellerListings = await db
      .select({
        id: listings.id,
        name: listings.name,
        description: listings.description,
        price: listings.price,
        imageUrl: listings.imageUrl,
        quantity: listings.quantity,
        campusZone: listings.campusZone,
        availableTimeSlots: listings.availableTimeSlots,
        protein: listings.protein,
        carbs: listings.carbs,
        fat: listings.fat,
        calories: listings.calories,
        isActive: listings.isActive,
        createdAt: listings.createdAt,
        sellerId: listings.sellerId,
        sellerName: sql<string>`${sellerInfo[0].name}`,
        sellerRating: sql<number>`(SELECT round(avg(rating), 1)::float FROM ratings WHERE seller_id = ${sellerId})`,
      })
      .from(listings)
      .where(and(eq(listings.sellerId, sellerId), eq(listings.isActive, true)))
      .orderBy(desc(listings.createdAt));

    // Get Reviews
    const sellerReviews = await db
      .select({
        id: ratings.id,
        rating: ratings.rating,
        review: ratings.review,
        createdAt: ratings.createdAt,
        buyerName: users.name,
      })
      .from(ratings)
      .innerJoin(users, eq(ratings.buyerId, users.id))
      .where(eq(ratings.sellerId, sellerId))
      .orderBy(desc(ratings.createdAt));

    // Calculate aggregated stats
    const totalListings = sellerListings.length;
    const reviewCount = sellerReviews.length;
    const averageRating =
      reviewCount > 0
        ? sellerReviews.reduce((acc, curr) => acc + curr.rating, 0) / reviewCount
        : 0;

    return NextResponse.json({
      seller: {
        ...sellerInfo[0],
        totalActiveListings: totalListings,
        reviewCount,
        averageRating: parseFloat(averageRating.toFixed(1)),
      },
      listings: sellerListings,
      reviews: sellerReviews,
    });
  } catch (error) {
    console.error("Seller Profile API Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
