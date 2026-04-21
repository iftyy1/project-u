import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, messages, users, notifications, listings } from "@/db/schema";
import { eq, and, asc } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { getPusher } from "@/lib/pusher";

// GET /api/orders/[id]/messages — Fetch all messages for an order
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

    // Verify the user is the buyer or seller of this order
    const [order] = await db
      .select({ buyerId: orders.buyerId, sellerId: orders.sellerId })
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (
      order.buyerId !== session.userId &&
      order.sellerId !== session.userId
    ) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    // Fetch messages with sender names
    const result = await db
      .select({
        id: messages.id,
        orderId: messages.orderId,
        senderId: messages.senderId,
        senderName: users.name,
        content: messages.content,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .innerJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.orderId, orderId))
      .orderBy(asc(messages.createdAt));

    return NextResponse.json({ messages: result });
  } catch (error) {
    console.error("Get messages error:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

// POST /api/orders/[id]/messages — Send a new message
export async function POST(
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
    const content = body.content?.trim();

    if (!content) {
      return NextResponse.json(
        { error: "Message content is required" },
        { status: 400 }
      );
    }

    if (content.length > 1000) {
      return NextResponse.json(
        { error: "Message too long (max 1000 characters)" },
        { status: 400 }
      );
    }

    // Verify the user is the buyer or seller of this order
    const [order] = await db
      .select({
        buyerId: orders.buyerId,
        sellerId: orders.sellerId,
        status: orders.status,
        listingId: orders.listingId,
      })
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (
      order.buyerId !== session.userId &&
      order.sellerId !== session.userId
    ) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    // Don't allow messages on completed/rejected orders
    if (order.status === "completed" || order.status === "rejected") {
      return NextResponse.json(
        { error: "Cannot send messages on closed orders" },
        { status: 400 }
      );
    }

    // Get sender name
    const [sender] = await db
      .select({ name: users.name })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    // Insert the message
    const [newMessage] = await db
      .insert(messages)
      .values({
        orderId,
        senderId: session.userId,
        content,
      })
      .returning();

    const messagePayload = {
      id: newMessage.id,
      orderId: newMessage.orderId,
      senderId: newMessage.senderId,
      senderName: sender?.name || "Unknown",
      content: newMessage.content,
      createdAt: newMessage.createdAt,
    };

    // Broadcast via Pusher
    const pusher = getPusher();
    await pusher.trigger(`order-${orderId}`, "new-message", messagePayload);

    // Persist notification for the other party
    const recipientId =
      session.userId === order.buyerId ? order.sellerId : order.buyerId;

    // Get listing name for context
    const [listing] = await db
      .select({ name: listings.name })
      .from(listings)
      .where(eq(listings.id, order.listingId))
      .limit(1);

    await db.insert(notifications).values({
      userId: recipientId,
      orderId,
      senderName: sender?.name || "Unknown",
      listingName: listing?.name || `Order #${orderId}`,
      messagePreview:
        content.length > 100 ? content.slice(0, 100) + "…" : content,
    });

    return NextResponse.json({ message: messagePayload }, { status: 201 });
  } catch (error) {
    console.error("Send message error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
