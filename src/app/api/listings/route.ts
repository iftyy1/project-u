import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { listings, users, ratings } from "@/db/schema";
import { eq, and, desc, sql, ilike } from "drizzle-orm";
import { getSession } from "@/lib/auth";

const createListingSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  description: z.string().min(10, "Description must be at least 10 characters").max(1000),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price format"),
  imageUrl: z.string().optional().nullable(),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(100),
  campusZone: z.string().min(1, "Campus zone is required"),
  availableTimeSlots: z.array(z.string()).min(1, "At least one time slot is required"),
  protein: z.string().optional().nullable(),
  carbs: z.string().optional().nullable(),
  fat: z.string().optional().nullable(),
  calories: z.number().int().optional().nullable(),
});

// GET /api/listings — Get listings filtered by university
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const universityName = searchParams.get("university") || session.universityName;
    const search = searchParams.get("search");
    const zone = searchParams.get("zone");

    // Start with base conditions
    const conditions = [
      eq(users.universityName, universityName),
      eq(listings.isActive, true)
    ];

    if (search) {
      conditions.push(ilike(listings.name, `%${search}%`));
    }
    
    if (zone && zone !== "All") {
      conditions.push(eq(listings.campusZone, zone));
    }

    // Get all active listings from the same university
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
        sellerEmail: users.email,
        sellerRating: sql<number>`(SELECT round(avg(rating), 1)::float FROM ratings WHERE seller_id = ${listings.sellerId})`,
      })
      .from(listings)
      .innerJoin(users, eq(listings.sellerId, users.id))
      .where(and(...conditions))
      .orderBy(desc(listings.createdAt));

    return NextResponse.json({ listings: results });
  } catch (error) {
    console.error("Get listings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch listings" },
      { status: 500 }
    );
  }
}

// POST /api/listings — Create a new listing
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const result = createListingSchema.safeParse(body);

    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      return NextResponse.json(
        { error: "Validation failed", details: errors },
        { status: 400 }
      );
    }

    const data = result.data;

    const [newListing] = await db
      .insert(listings)
      .values({
        sellerId: session.userId,
        name: data.name,
        description: data.description,
        price: data.price,
        imageUrl: data.imageUrl || null,
        quantity: data.quantity,
        campusZone: data.campusZone,
        availableTimeSlots: data.availableTimeSlots,
        protein: data.protein || null,
        carbs: data.carbs || null,
        fat: data.fat || null,
        calories: data.calories || null,
      })
      .returning();

    return NextResponse.json({ listing: newListing }, { status: 201 });
  } catch (error) {
    console.error("Create listing error:", error);
    return NextResponse.json(
      { error: "Failed to create listing" },
      { status: 500 }
    );
  }
}
