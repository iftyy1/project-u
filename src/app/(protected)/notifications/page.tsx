"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NotificationItem {
  id: number;
  userId: number;
  orderId: number;
  senderName: string;
  listingName: string;
  messagePreview: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  async function fetchNotifications() {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchNotifications();
  }, []);

  async function markAllRead() {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  }

  async function handleNotificationClick(notification: NotificationItem) {
    // Mark as read
    if (!notification.isRead) {
      try {
        await fetch("/api/notifications", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notificationId: notification.id }),
        });
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notification.id ? { ...n, isRead: true } : n
          )
        );
      } catch (err) {
        console.error("Failed to mark as read:", err);
      }
    }
    router.push(`/order/${notification.orderId}`);
  }

  function formatTime(dateStr: string) {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl text-slate-900">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {unreadCount > 0
              ? `${unreadCount} unread message${unreadCount > 1 ? "s" : ""}`
              : "You\u2019re all caught up"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={markAllRead}
            className="text-xs gap-1.5"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </Button>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-sky-200 bg-sky-50 text-sky-700">
            <Bell className="h-5 w-5" />
          </div>
          <h3 className="font-semibold text-lg">No notifications yet</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            When someone messages you about an order, you&apos;ll see it here.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <button
              key={notification.id}
              onClick={() => handleNotificationClick(notification)}
              className={`w-full text-left rounded-xl border p-4 transition-all hover:shadow-md cursor-pointer ${
                notification.isRead
                  ? "bg-card border-border"
                  : "bg-gradient-to-r from-orange-50/80 to-amber-50/80 border-orange-200 dark:from-orange-950/20 dark:to-amber-950/20 dark:border-orange-800"
              }`}
            >
              <div className="flex gap-3">
                {/* Icon */}
                <div
                  className={`shrink-0 mt-0.5 flex h-9 w-9 items-center justify-center rounded-full ${
                    notification.isRead
                      ? "bg-muted text-muted-foreground"
                      : "bg-gradient-to-br from-orange-500 to-amber-500 text-white"
                  }`}
                >
                  <MessageSquare className="h-4 w-4" />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`text-sm ${
                        notification.isRead
                          ? "text-foreground"
                          : "text-foreground font-semibold"
                      }`}
                    >
                      {notification.senderName}{" "}
                      <span className="text-muted-foreground font-normal">
                        messaged on
                      </span>{" "}
                      <span className="font-medium">
                        {notification.listingName}
                      </span>
                    </p>
                    <span className="shrink-0 text-[10px] text-muted-foreground mt-0.5">
                      {formatTime(notification.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                    &quot;{notification.messagePreview}&quot;
                  </p>
                  <p className="mt-1.5 text-[10px] text-muted-foreground">
                    Order #{notification.orderId}
                  </p>
                </div>

                {/* Unread dot */}
                {!notification.isRead && (
                  <div className="shrink-0 mt-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-orange-500 animate-pulse" />
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
