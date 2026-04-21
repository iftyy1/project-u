"use client";

import { useState, useEffect, use } from "react";
import { useAuth } from "@/lib/auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PaymentForm } from "@/components/payment-form";
import { ReviewForm } from "@/components/review-form";
import { RatingStars } from "@/components/rating-stars";
import { getStatusConfig } from "@/components/order-card";
import { OrderChat } from "@/components/order-chat";
import Link from "next/link";

interface OrderDetail {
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
  sellerName: string;
  sellerEmail: string;
  sellerBkashNumber: string | null;
}

interface PaymentDetail {
  id: number;
  orderId: number;
  transactionId: string;
  status: string;
  createdAt: string;
}

interface RatingDetail {
  id: number;
  rating: number;
  review: string | null;
  createdAt: string;
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, mode } = useAuth();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [payment, setPayment] = useState<PaymentDetail | null>(null);
  const [rating, setRating] = useState<RatingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  async function fetchOrder() {
    try {
      const res = await fetch(`/api/orders/${id}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data.order);
        setPayment(data.payment);
        setRating(data.rating);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to load order");
      }
    } catch {
      setError("Failed to load order");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function updateStatus(newStatus: string) {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        await fetchOrder();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="text-center py-16 space-y-3">
        <div className="text-5xl">😕</div>
        <h3 className="font-semibold text-lg">{error || "Order not found"}</h3>
        <Link href="/orders">
          <Button variant="outline" className="mt-2">Back to Orders</Button>
        </Link>
      </div>
    );
  }

  const isBuyer = user?.id === order.buyerId;
  const isSeller = user?.id === order.sellerId;
  const statusConfig = getStatusConfig(order.status);
  const totalPrice = (parseFloat(order.listingPrice) * order.quantity).toFixed(2);
  const date = new Date(order.createdAt).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  // Status flow steps
  const STATUS_STEPS = [
    { key: "pending_payment", label: "Payment Pending" },
    { key: "payment_submitted", label: "Payment Sent" },
    { key: "payment_verified", label: "Verified" },
    { key: "preparing", label: "Preparing" },
    { key: "delivered", label: "Delivered" },
    { key: "completed", label: "Completed" },
  ];
  const currentStepIndex = STATUS_STEPS.findIndex(
    (s) => s.key === order.status
  );
  const isRejected = order.status === "rejected";

  // Seller actions based on current status
  const SELLER_ACTIONS: Record<string, { label: string; status: string; color: string }[]> = {
    payment_submitted: [
      { label: "✅ Verify Payment", status: "payment_verified", color: "bg-emerald-500 hover:bg-emerald-600" },
      { label: "❌ Reject", status: "rejected", color: "bg-red-500 hover:bg-red-600" },
    ],
    payment_verified: [
      { label: "👨‍🍳 Start Preparing", status: "preparing", color: "bg-orange-500 hover:bg-orange-600" },
    ],
    preparing: [
      { label: "📦 Mark as Delivered", status: "delivered", color: "bg-blue-500 hover:bg-blue-600" },
    ],
    delivered: [
      { label: "🎉 Complete Order", status: "completed", color: "bg-green-500 hover:bg-green-600" },
    ],
  };

  const sellerActions = isSeller ? SELLER_ACTIONS[order.status] || [] : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            href={mode === "buyer" ? "/orders" : "/seller/orders"}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to Orders
          </Link>
          <h1 className="text-xl font-bold mt-1">Order #{order.id}</h1>
        </div>
        <Badge
          variant="secondary"
          className={`px-3 py-1 ${statusConfig.color}`}
        >
          {statusConfig.emoji} {statusConfig.label}
        </Badge>
      </div>

      {/* Progress bar (non-rejected) */}
      {!isRejected && (
        <div className="space-y-2">
          <div className="flex justify-between">
            {STATUS_STEPS.map((step, i) => (
              <div
                key={step.key}
                className={`text-[9px] text-center flex-1 ${
                  i <= currentStepIndex
                    ? "text-orange-600 dark:text-orange-400 font-medium"
                    : "text-muted-foreground"
                }`}
              >
                {step.label}
              </div>
            ))}
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-500"
              style={{
                width: `${((currentStepIndex + 1) / STATUS_STEPS.length) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Rejected banner */}
      {isRejected && (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 p-4 text-center">
          <p className="text-sm text-red-600 dark:text-red-400 font-medium">
            This order was rejected by the seller. Your listing quantity has been restored.
          </p>
        </div>
      )}

      {/* Listing card */}
      <div className="rounded-xl border bg-card p-4 flex gap-3">
        <div className="w-16 h-16 rounded-lg bg-muted overflow-hidden shrink-0">
          {order.listingImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={order.listingImageUrl} alt={order.listingName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-2xl opacity-50">🍽️</span>
            </div>
          )}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold">{order.listingName}</h3>
          <p className="text-sm text-muted-foreground">
            {isBuyer ? `Seller: ${order.sellerName}` : `Buyer ID: ${order.buyerId}`}
          </p>
        </div>
        <div className="text-right">
          <p className="font-bold">৳{totalPrice}</p>
          <p className="text-xs text-muted-foreground">x{order.quantity}</p>
        </div>
      </div>

      {/* Order Info */}
      <div className="rounded-xl border bg-card p-4 space-y-3">
        <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
          Order Details
        </h2>
        <div className="space-y-2">
          <DetailRow label="Order ID" value={`#${order.id}`} />
          <DetailRow label="Placed" value={date} />
          <DetailRow label="Pickup Zone" value={`📍 ${order.campusZone}`} />
          <DetailRow label="Pickup Time" value={`🕐 ${order.selectedTimeSlot}`} />
          <DetailRow label="Quantity" value={`${order.quantity}`} />
          <DetailRow label="Unit Price" value={`৳${order.listingPrice}`} />
          <DetailRow label="Total" value={`৳${totalPrice}`} bold />
        </div>
      </div>

      {/* Chat */}
      <OrderChat
        orderId={order.id}
        currentUserId={user!.id}
        currentUserName={user!.name}
        orderStatus={order.status}
      />

      {/* Payment Info */}
      {payment && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
            Payment Info
          </h2>
          <div className="space-y-2">
            <DetailRow label="Transaction ID" value={payment.transactionId} />
            <DetailRow
              label="Status"
              value={
                payment.status === "accepted"
                  ? "✅ Verified"
                  : payment.status === "rejected"
                  ? "❌ Rejected"
                  : "⏳ Pending Review"
              }
            />
          </div>
        </div>
      )}

      {/* Payment Form (buyer, pending_payment only) */}
      {isBuyer && order.status === "pending_payment" && (
        order.sellerBkashNumber ? (
          <PaymentForm
            orderId={order.id}
            totalAmount={totalPrice}
            sellerBkashNumber={order.sellerBkashNumber}
            onSuccess={fetchOrder}
          />
        ) : (
          <div className="rounded-xl border border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/30 p-5 text-center space-y-2">
            <p className="text-xl">⚠️</p>
            <h3 className="font-semibold text-orange-900 dark:text-orange-300">
              Seller bKash Not Configured
            </h3>
            <p className="text-sm text-orange-800 dark:text-orange-400">
              The seller hasn&apos;t added their bKash number yet. Please contact them or wait for them to update their profile.
            </p>
          </div>
        )
      )}

      {/* Seller Actions */}
      {sellerActions.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
            Actions
          </h2>
          <div className="flex gap-2">
            {sellerActions.map((action) => (
              <Button
                key={action.status}
                onClick={() => updateStatus(action.status)}
                disabled={isUpdating}
                className={`flex-1 text-white ${action.color}`}
              >
                {isUpdating ? "..." : action.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Reviews (Buyer logic) */}
      {isBuyer && order.status === "completed" && !rating && (
        <ReviewForm
          orderId={order.id}
          sellerName={order.sellerName}
          onSuccess={fetchOrder}
        />
      )}

      {/* Display Rating (if submitted) */}
      {rating && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
            Review Submitted
          </h2>
          <div className="space-y-2">
            <RatingStars value={rating.rating} />
            {rating.review && (
              <p className="text-sm text-muted-foreground italic bg-muted/50 p-3 rounded-lg border">
                &quot;{rating.review}&quot;
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`text-sm ${bold ? "font-bold" : "font-medium"}`}>
        {value}
      </span>
    </div>
  );
}
