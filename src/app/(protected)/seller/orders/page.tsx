"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { OrderCard, type OrderCardData } from "@/components/order-card";
import { useRouter } from "next/navigation";
import { ClipboardList } from "lucide-react";

type SellerFilter =
  | "all"
  | "payment_submitted"
  | "preparing"
  | "delivered"
  | "completed";

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<OrderCardData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<SellerFilter>("all");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const router = useRouter();

  async function fetchOrders() {
    try {
      const res = await fetch("/api/orders/seller");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  async function quickUpdate(orderId: number, newStatus: string) {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        await fetchOrders();
      }
    } catch (error) {
      console.error("Failed to update:", error);
    } finally {
      setUpdatingId(null);
    }
  }

  const filtered = orders.filter((o) => {
    if (filter === "all") return true;
    return o.status === filter;
  });

  const FILTERS: { key: SellerFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: orders.length },
    {
      key: "payment_submitted",
      label: "Payment Sent",
      count: orders.filter((o) => o.status === "payment_submitted").length,
    },
    {
      key: "preparing",
      label: "Preparing",
      count: orders.filter((o) => o.status === "preparing").length,
    },
    {
      key: "delivered",
      label: "Delivered",
      count: orders.filter((o) => o.status === "delivered").length,
    },
    {
      key: "completed",
      label: "Completed",
      count: orders.filter((o) => o.status === "completed").length,
    },
  ];

  function getQuickAction(order: OrderCardData) {
    const isUpdating = updatingId === order.id;

    switch (order.status) {
      case "payment_submitted":
        return (
          <div className="flex gap-2 w-full">
            <Button
              size="sm"
              onClick={() => quickUpdate(order.id, "payment_verified")}
              disabled={isUpdating}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs h-7"
            >
              {isUpdating ? "..." : "✅ Verify"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => quickUpdate(order.id, "rejected")}
              disabled={isUpdating}
              className="text-xs h-7 text-red-600 hover:text-red-700"
            >
              Reject
            </Button>
          </div>
        );
      case "payment_verified":
        return (
          <Button
            size="sm"
            onClick={() => quickUpdate(order.id, "preparing")}
            disabled={isUpdating}
            className="h-7 w-full bg-sky-500 text-xs text-white hover:bg-sky-600"
          >
            {isUpdating ? "..." : "Start Preparing"}
          </Button>
        );
      case "preparing":
        return (
          <Button
            size="sm"
            onClick={() => quickUpdate(order.id, "delivered")}
            disabled={isUpdating}
            className="h-7 w-full bg-sky-500 text-xs text-white hover:bg-sky-600"
          >
            {isUpdating ? "..." : "Mark Delivered"}
          </Button>
        );
      case "delivered":
        return (
          <Button
            size="sm"
            onClick={() => quickUpdate(order.id, "completed")}
            disabled={isUpdating}
            className="h-7 w-full bg-sky-500 text-xs text-white hover:bg-sky-600"
          >
            {isUpdating ? "..." : "Complete"}
          </Button>
        );
      default:
        return (
          <Button
            size="sm"
            variant="outline"
            onClick={() => router.push(`/order/${order.id}`)}
            className="text-xs h-7"
          >
            View Details
          </Button>
        );
    }
  }

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-heading text-3xl text-slate-900">Incoming Orders</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage and fulfill your orders
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`cursor-pointer shrink-0 px-3 py-1.5 text-xs ${
              filter === f.key
                ? "rounded-full bg-sky-500 text-white hover:bg-sky-600"
                : "rounded-full border border-slate-200 bg-white text-slate-600 hover:border-sky-200"
            }`}
            onClick={() => setFilter(f.key)}
          >
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-sky-200 bg-sky-50 text-sky-700">
            <ClipboardList className="h-5 w-5" />
          </div>
          <h3 className="font-semibold text-lg">No orders yet</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            When buyers place orders for your listings, they will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              viewAs="seller"
              actionSlot={getQuickAction(order)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
