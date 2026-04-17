import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { orders, messages, users } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { getSession } from "@/lib/auth";

async function getOrderAndVerifyAccess(orderId: number, userId: number) {
  const [order] = await db
    .select({ buyerId: orders.buyerId, sellerId: orders.sellerId })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);

  if (!order) return null;
  if (order.buyerId !== userId && order.sellerId !== userId) return null;
  return order;
}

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

    const order = await getOrderAndVerifyAccess(orderId, session.userId);
    if (!order) {
      return NextResponse.json({ error: "Order not found or not authorized" }, { status: 404 });
    }

    const results = await db
      .select({
        id: messages.id,
        senderId: messages.senderId,
        senderName: users.name,
        content: messages.content,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .innerJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.orderId, orderId))
      .orderBy(asc(messages.createdAt));

    return NextResponse.json({ messages: results });
  } catch (error) {
    console.error("Get messages error:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

const sendMessageSchema = z.object({
  content: z.string().min(1).max(1000),
});

// POST /api/orders/[id]/messages — Send a message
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

    const order = await getOrderAndVerifyAccess(orderId, session.userId);
    if (!order) {
      return NextResponse.json({ error: "Order not found or not authorized" }, { status: 404 });
    }

    const body = await request.json();
    const result = sendMessageSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: "Invalid message content" }, { status: 400 });
    }

    const [newMessage] = await db
      .insert(messages)
      .values({
        orderId,
        senderId: session.userId,
        content: result.data.content,
      })
      .returning();

    const [sender] = await db
      .select({ name: users.name })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    return NextResponse.json(
      { message: { ...newMessage, senderName: sender?.name ?? "Unknown" } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Send message error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
