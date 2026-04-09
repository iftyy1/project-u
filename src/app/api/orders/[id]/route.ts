import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, listings, users, payments, ratings } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSession } from "@/lib/auth";

// GET /api/orders/[id] — Get order detail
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
    const orderId = parseInt(id, 10);
    if (isNaN(orderId)) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    const [order] = await db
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
        sellerEmail: users.email,
        sellerBkashNumber: users.bkashNumber,
      })
      .from(orders)
      .innerJoin(listings, eq(orders.listingId, listings.id))
      .innerJoin(users, eq(orders.sellerId, users.id))
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Only buyer or seller can view
    if (order.buyerId !== session.userId && order.sellerId !== session.userId) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    // Get payment info
    const paymentResults = await db
      .select()
      .from(payments)
      .where(eq(payments.orderId, orderId));

    // Get rating info
    const ratingResults = await db
      .select()
      .from(ratings)
      .where(eq(ratings.orderId, orderId));

    return NextResponse.json({
      order,
      payment: paymentResults[0] || null,
      rating: ratingResults[0] || null,
    });
  } catch (error) {
    console.error("Get order error:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

// Valid status transitions for seller
const SELLER_TRANSITIONS: Record<string, string[]> = {
  payment_submitted: ["payment_verified", "rejected"],
  payment_verified: ["preparing"],
  preparing: ["delivered"],
  delivered: ["completed"],
};

// PATCH /api/orders/[id] — Update order status (seller only)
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
    const orderId = parseInt(id, 10);
    if (isNaN(orderId)) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    const body = await request.json();
    const newStatus = body.status;

    if (!newStatus) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 });
    }

    // Verify ownership (seller only can update status)
    const [order] = await db
      .select()
      .from(orders)
      .where(
        and(eq(orders.id, orderId), eq(orders.sellerId, session.userId))
      )
      .limit(1);

    if (!order) {
      return NextResponse.json(
        { error: "Order not found or not authorized" },
        { status: 404 }
      );
    }

    // Validate status transition
    const allowedTransitions = SELLER_TRANSITIONS[order.status] || [];
    if (!allowedTransitions.includes(newStatus)) {
      return NextResponse.json(
        {
          error: `Cannot transition from "${order.status}" to "${newStatus}"`,
        },
        { status: 400 }
      );
    }

    // If rejecting, restore listing quantity
    if (newStatus === "rejected") {
      const [listing] = await db
        .select()
        .from(listings)
        .where(eq(listings.id, order.listingId))
        .limit(1);

      if (listing) {
        await db
          .update(listings)
          .set({ quantity: listing.quantity + order.quantity })
          .where(eq(listings.id, order.listingId));
      }
    }

    // Update payment status if verifying/rejecting payment
    if (newStatus === "payment_verified") {
      await db
        .update(payments)
        .set({ status: "accepted" })
        .where(eq(payments.orderId, orderId));
    } else if (newStatus === "rejected") {
      await db
        .update(payments)
        .set({ status: "rejected" })
        .where(eq(payments.orderId, orderId));
    }

    const [updated] = await db
      .update(orders)
      .set({ status: newStatus })
      .where(eq(orders.id, orderId))
      .returning();

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("Update order error:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
