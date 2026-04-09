import { NextResponse } from "next/server";
import { db } from "@/db";
import { listings, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getSession } from "@/lib/auth";

// GET /api/listings/mine — Get current seller's listings
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const results = await db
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
        sellerName: users.name,
      })
      .from(listings)
      .innerJoin(users, eq(listings.sellerId, users.id))
      .where(eq(listings.sellerId, session.userId))
      .orderBy(desc(listings.createdAt));

    return NextResponse.json({ listings: results });
  } catch (error) {
    console.error("Get my listings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch listings" },
      { status: 500 }
    );
  }
}
