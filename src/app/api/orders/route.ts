import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { orders, listings, users } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { getSession } from "@/lib/auth";

const createOrderSchema = z.object({
  listingId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(50),
  selectedTimeSlot: z.string().min(1),
  campusZone: z.string().min(1),
});

// POST /api/orders — Create a new order
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const result = createOrderSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    // Fetch listing to verify it exists, is active, and has enough quantity
    const [listing] = await db
      .select()
      .from(listings)
      .where(and(eq(listings.id, data.listingId), eq(listings.isActive, true)))
      .limit(1);

    if (!listing) {
      return NextResponse.json(
        { error: "Listing not found or inactive" },
        { status: 404 }
      );
    }

    if (listing.quantity < data.quantity) {
      return NextResponse.json(
        { error: `Only ${listing.quantity} available` },
        { status: 400 }
      );
    }

    // Can't order your own listing
    if (listing.sellerId === session.userId) {
      return NextResponse.json(
        { error: "You cannot order your own listing" },
        { status: 400 }
      );
    }

    // Create the order
    const [newOrder] = await db
      .insert(orders)
      .values({
        buyerId: session.userId,
        sellerId: listing.sellerId,
        listingId: data.listingId,
        quantity: data.quantity,
        selectedTimeSlot: data.selectedTimeSlot,
        campusZone: data.campusZone,
      })
      .returning();

    // Decrement listing quantity
    await db
      .update(listings)
      .set({ quantity: listing.quantity - data.quantity })
      .where(eq(listings.id, data.listingId));

    return NextResponse.json({ order: newOrder }, { status: 201 });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

// GET /api/orders — Get buyer's orders
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
        sellerName: users.name,
      })
      .from(orders)
      .innerJoin(listings, eq(orders.listingId, listings.id))
      .innerJoin(users, eq(orders.sellerId, users.id))
      .where(eq(orders.buyerId, session.userId))
      .orderBy(desc(orders.createdAt));

    return NextResponse.json({ orders: results });
  } catch (error) {
    console.error("Get orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
