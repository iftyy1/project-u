import { NextResponse } from "next/server";
import { db } from "@/db";
import { listings, users, ratings } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { getSession } from "@/lib/auth";

// GET /api/listings/[id] — Get a single listing
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const listingId = parseInt(id, 10);
    if (isNaN(listingId)) {
      return NextResponse.json({ error: "Invalid listing ID" }, { status: 400 });
    }

    const [listing] = await db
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
        sellerEmail: users.email,
        universityName: users.universityName,
        sellerRating: sql<number>`(SELECT round(avg(rating), 1)::float FROM ratings WHERE seller_id = ${listings.sellerId})`,
      })
      .from(listings)
      .innerJoin(users, eq(listings.sellerId, users.id))
      .where(eq(listings.id, listingId))
      .limit(1);

    if (!listing) {
      return NextResponse.json(
        { error: "Listing not found" },
        { status: 404 }
      );
    }

    // Only allow viewing listings from same university
    if (listing.universityName !== session.universityName) {
      return NextResponse.json(
        { error: "Not authorized to view this listing" },
        { status: 403 }
      );
    }

    return NextResponse.json({ listing });
  } catch (error) {
    console.error("Get listing error:", error);
    return NextResponse.json(
      { error: "Failed to fetch listing" },
      { status: 500 }
    );
  }
}

// PATCH /api/listings/[id] — Toggle active status
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const listingId = parseInt(id, 10);
    if (isNaN(listingId)) {
      return NextResponse.json({ error: "Invalid listing ID" }, { status: 400 });
    }

    const body = await request.json();

    // Verify ownership
    const [existing] = await db
      .select()
      .from(listings)
      .where(
        and(eq(listings.id, listingId), eq(listings.sellerId, session.userId))
      )
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Listing not found or not owned by you" },
        { status: 404 }
      );
    }

    const [updated] = await db
      .update(listings)
      .set({
        ...(body.isActive !== undefined && { isActive: body.isActive }),
        ...(body.quantity !== undefined && { quantity: body.quantity }),
      })
      .where(eq(listings.id, listingId))
      .returning();

    return NextResponse.json({ listing: updated });
  } catch (error) {
    console.error("Update listing error:", error);
    return NextResponse.json(
      { error: "Failed to update listing" },
      { status: 500 }
    );
  }
}

// DELETE /api/listings/[id]
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const listingId = parseInt(id, 10);
    if (isNaN(listingId)) {
      return NextResponse.json({ error: "Invalid listing ID" }, { status: 400 });
    }

    // Verify ownership
    const [existing] = await db
      .select()
      .from(listings)
      .where(
        and(eq(listings.id, listingId), eq(listings.sellerId, session.userId))
      )
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Listing not found or not owned by you" },
        { status: 404 }
      );
    }

    await db.delete(listings).where(eq(listings.id, listingId));

    return NextResponse.json({ message: "Listing deleted" });
  } catch (error) {
    console.error("Delete listing error:", error);
    return NextResponse.json(
      { error: "Failed to delete listing" },
      { status: 500 }
    );
  }
}
