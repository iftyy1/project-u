"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { OrderCard, type OrderCardData } from "@/components/order-card";

type OrderFilter = "all" | "active" | "completed" | "rejected";

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<OrderCardData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<OrderFilter>("all");

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders");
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
    fetchOrders();
  }, []);

  const ACTIVE_STATUSES = [
    "pending_payment",
    "payment_submitted",
    "payment_verified",
    "preparing",
    "delivered",
  ];

  const filtered = orders.filter((o) => {
    if (filter === "all") return true;
    if (filter === "active") return ACTIVE_STATUSES.includes(o.status);
    if (filter === "completed") return o.status === "completed";
    if (filter === "rejected") return o.status === "rejected";
    return true;
  });

  const FILTERS: { key: OrderFilter; label: string }[] = [
    { key: "all", label: `All (${orders.length})` },
    {
      key: "active",
      label: `Active (${orders.filter((o) => ACTIVE_STATUSES.includes(o.status)).length})`,
    },
    {
      key: "completed",
      label: `Done (${orders.filter((o) => o.status === "completed").length})`,
    },
    {
      key: "rejected",
      label: `Rejected (${orders.filter((o) => o.status === "rejected").length})`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track your food orders
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {FILTERS.map((f) => (
          <Badge
            key={f.key}
            variant={filter === f.key ? "default" : "secondary"}
            className={`cursor-pointer shrink-0 px-3 py-1.5 text-xs ${
              filter === f.key
                ? "bg-orange-500 hover:bg-orange-600 text-white"
                : "hover:bg-muted"
            }`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </Badge>
        ))}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <div className="text-5xl">📋</div>
          <h3 className="font-semibold text-lg">No orders yet</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            When you place an order, it will appear here so you can track its
            status.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <OrderCard key={order.id} order={order} viewAs="buyer" />
          ))}
        </div>
      )}
    </div>
  );
}
