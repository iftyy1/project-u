"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SellerDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold">Seller Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Overview of your sales activity
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <DashboardStat
          label="Active Listings"
          value="0"
          icon="🍽️"
          color="from-orange-500/10 to-amber-500/10"
          textColor="text-orange-600"
        />
        <DashboardStat
          label="Pending Orders"
          value="0"
          icon="⏳"
          color="from-blue-500/10 to-cyan-500/10"
          textColor="text-blue-600"
        />
        <DashboardStat
          label="Completed"
          value="0"
          icon="✅"
          color="from-emerald-500/10 to-green-500/10"
          textColor="text-emerald-600"
        />
        <DashboardStat
          label="Revenue"
          value="৳0"
          icon="💰"
          color="from-purple-500/10 to-pink-500/10"
          textColor="text-purple-600"
        />
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 gap-2">
          <Link href="/seller/listings">
            <Button
              variant="outline"
              className="w-full justify-start h-12 gap-3"
            >
              <span className="text-lg">➕</span>
              <div className="text-left">
                <p className="font-medium text-sm">Create New Listing</p>
                <p className="text-xs text-muted-foreground">
                  Add a food item to sell
                </p>
              </div>
            </Button>
          </Link>
          <Link href="/seller/orders">
            <Button
              variant="outline"
              className="w-full justify-start h-12 gap-3"
            >
              <span className="text-lg">📦</span>
              <div className="text-left">
                <p className="font-medium text-sm">Manage Orders</p>
                <p className="text-xs text-muted-foreground">
                  View and fulfill orders
                </p>
              </div>
            </Button>
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="space-y-3">
        <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
          Recent Activity
        </h2>
        <div className="text-center py-8 space-y-2">
          <div className="text-4xl">📊</div>
          <p className="text-sm text-muted-foreground">
            No recent activity. Start by creating a listing!
          </p>
        </div>
      </div>
    </div>
  );
}

function DashboardStat({
  label,
  value,
  icon,
  color,
  textColor,
}: {
  label: string;
  value: string;
  icon: string;
  color: string;
  textColor: string;
}) {
  return (
    <div
      className={`rounded-xl border bg-gradient-to-br ${color} p-4 space-y-2`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xl">{icon}</span>
      </div>
      <div>
        <p className={`text-2xl font-bold ${textColor}`}>{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
