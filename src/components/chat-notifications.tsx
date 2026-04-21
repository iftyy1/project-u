"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth-context";
import { useNotifications } from "@/lib/notification-context";
import { usePathname, useRouter } from "next/navigation";
import Pusher from "pusher-js";
import { toast } from "sonner";

interface ActiveOrder {
  id: number;
  listingName: string;
  buyerId: number;
  sellerId: number;
}

interface IncomingMessage {
  id: number;
  orderId: number;
  senderId: number;
  senderName: string;
  content: string;
  createdAt: string;
}

export function ChatNotifications() {
  const { user } = useAuth();
  const { refreshCount } = useNotifications();
  const pathname = usePathname();
  const router = useRouter();
  const pusherRef = useRef<Pusher | null>(null);
  const channelsRef = useRef<string[]>([]);

  useEffect(() => {
    if (!user) return;

    const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const pusherCluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
    if (!pusherKey || !pusherCluster) return;

    let cancelled = false;

    async function subscribe() {
      try {
        const res = await fetch("/api/orders/active");
        if (!res.ok) return;
        const data = await res.json();
        const activeOrders: ActiveOrder[] = data.orders;

        if (cancelled || activeOrders.length === 0) return;

        // Create Pusher connection
        const pusher = new Pusher(pusherKey!, { cluster: pusherCluster! });
        pusherRef.current = pusher;

        // Build a lookup so we can show order info in the toast
        const orderMap = new Map<number, ActiveOrder>();
        activeOrders.forEach((o) => orderMap.set(o.id, o));

        // Subscribe to each active order channel
        activeOrders.forEach((order) => {
          const channelName = `order-${order.id}`;
          channelsRef.current.push(channelName);
          const channel = pusher.subscribe(channelName);

          channel.bind("new-message", (msg: IncomingMessage) => {
            // Don't notify for own messages
            if (msg.senderId === user!.id) return;

            // Don't show toast if user is already viewing this order's page
            const currentPath = window.location.pathname;
            if (currentPath === `/order/${order.id}`) return;

            const orderInfo = orderMap.get(msg.orderId);
            const listingName = orderInfo?.listingName || `Order #${msg.orderId}`;

            // Determine the role label
            const isSeller = order.sellerId === user!.id;
            const roleLabel = isSeller ? "Buyer" : "Seller";

            toast.message(`💬 New message on "${listingName}"`, {
              description: `${roleLabel} ${msg.senderName}: ${msg.content.length > 80 ? msg.content.slice(0, 80) + "…" : msg.content}`,
              action: {
                label: "View",
                onClick: () => router.push(`/order/${msg.orderId}`),
              },
              duration: 6000,
            });

            // Refresh the unread badge count
            refreshCount();
          });
        });
      } catch (err) {
        console.error("Chat notifications setup failed:", err);
      }
    }

    subscribe();

    return () => {
      cancelled = true;
      if (pusherRef.current) {
        channelsRef.current.forEach((ch) => {
          pusherRef.current!.unsubscribe(ch);
        });
        pusherRef.current.disconnect();
        pusherRef.current = null;
        channelsRef.current = [];
      }
    };
  }, [user, router, refreshCount]);

  // No visual output — this is a background listener
  return null;
}
