import { NextResponse } from "next/server";
import { db } from "@/db";
import { listings, users } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  try {
    const rows = await db
      .select({
        id: listings.id,
        name: listings.name,
        price: listings.price,
        campusZone: listings.campusZone,
        createdAt: listings.createdAt,
        universityName: users.universityName,
      })
      .from(listings)
      .innerJoin(users, eq(listings.sellerId, users.id))
      .where(eq(listings.isActive, true))
      .orderBy(desc(listings.createdAt))
      .limit(300);

    const seenUniversities = new Set<string>();
    const feed = rows.filter((row) => {
      if (seenUniversities.has(row.universityName)) {
        return false;
      }
      seenUniversities.add(row.universityName);
      return true;
    });

    return NextResponse.json({ feed });
  } catch (error) {
    console.error("Get live listings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch live listings" },
      { status: 500 }
    );
  }
}
