"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export interface OrderCardData {
  id: number;
  buyerId: number;
  sellerId: number;
  listingId: number;
  quantity: number;
  selectedTimeSlot: string;
  campusZone: string;
  status: string;
  createdAt: string;
  listingName: string;
  listingPrice: string;
  listingImageUrl: string | null;
  sellerName?: string;
  buyerName?: string;
  buyerEmail?: string;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; emoji: string }
> = {
  pending_payment: {
    label: "Payment Pending",
    color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    emoji: "⏳",
  },
  payment_submitted: {
    label: "Payment Submitted",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    emoji: "💳",
  },
  payment_verified: {
    label: "Payment Verified",
    color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
    emoji: "✅",
  },
  preparing: {
    label: "Preparing",
    color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    emoji: "👨‍🍳",
  },
  delivered: {
    label: "Delivered",
    color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
    emoji: "📦",
  },
  completed: {
    label: "Completed",
    color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    emoji: "🎉",
  },
  rejected: {
    label: "Rejected",
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    emoji: "❌",
  },
};

export function getStatusConfig(status: string) {
  return STATUS_CONFIG[status] || { label: status, color: "bg-muted", emoji: "❓" };
}

interface OrderCardProps {
  order: OrderCardData;
  viewAs: "buyer" | "seller";
  actionSlot?: React.ReactNode;
}

export function OrderCard({ order, viewAs, actionSlot }: OrderCardProps) {
  const statusConfig = getStatusConfig(order.status);
  const totalPrice = (parseFloat(order.listingPrice) * order.quantity).toFixed(2);
  const date = new Date(order.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <Link href={`/order/${order.id}`}>
      <div className="rounded-xl border bg-card p-4 space-y-3 hover:shadow-md transition-shadow">
        {/* Top row: image + info */}
        <div className="flex gap-3">
          <div className="w-16 h-16 rounded-lg bg-muted overflow-hidden shrink-0">
            {order.listingImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={order.listingImageUrl}
                alt={order.listingName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-2xl opacity-50">🍽️</span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm line-clamp-1">
              {order.listingName}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {viewAs === "buyer"
                ? `Seller: ${order.sellerName}`
                : `Buyer: ${order.buyerName}`}
            </p>
            <p className="text-xs text-muted-foreground">{date}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="font-bold text-sm">৳{totalPrice}</p>
            <p className="text-[10px] text-muted-foreground">
              x{order.quantity}
            </p>
          </div>
        </div>

        {/* Status + meta */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="secondary"
              className={`text-[10px] px-2 py-0.5 ${statusConfig.color}`}
            >
              {statusConfig.emoji} {statusConfig.label}
            </Badge>
            <Badge variant="secondary" className="text-[10px] px-1.5">
              📍 {order.campusZone}
            </Badge>
            <Badge variant="secondary" className="text-[10px] px-1.5">
              🕐 {order.selectedTimeSlot}
            </Badge>
          </div>
        </div>

        {/* Actions */}
        {actionSlot && (
          <div className="pt-1" onClick={(e) => e.preventDefault()}>
            {actionSlot}
          </div>
        )}
      </div>
    </Link>
  );
}
