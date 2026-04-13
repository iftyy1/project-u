"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/rating-stars";
import { Plus, ClipboardList, ChartNoAxesColumn } from "lucide-react";

interface DashboardStats {
  activeListings: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  averageRating: number | null;
  ratingCount: number;
}

export default function SellerDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/seller/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Failed to fetch stats", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchStats();
  }, []);
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="font-heading text-3xl text-slate-900">Seller Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Overview of your sales activity
        </p>
      </div>

      {/* Stats Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 animate-pulse">
          <div className="h-24 rounded-xl bg-muted" />
          <div className="h-24 rounded-xl bg-muted" />
          <div className="h-24 rounded-xl bg-muted" />
          <div className="h-24 rounded-xl bg-muted" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <DashboardStat
            label="Active Listings"
            value={(stats?.activeListings || 0).toString()}
            color="from-sky-500/10 to-cyan-500/10"
            textColor="text-sky-700"
          />
          <DashboardStat
            label="Pending Orders"
            value={(stats?.pendingOrders || 0).toString()}
            color="from-blue-500/10 to-cyan-500/10"
            textColor="text-blue-600"
          />
          <DashboardStat
            label="Completed"
            value={(stats?.completedOrders || 0).toString()}
            color="from-emerald-500/10 to-green-500/10"
            textColor="text-emerald-600"
          />
          <DashboardStat
            label="Revenue"
            value={`৳${stats?.totalRevenue || 0}`}
            color="from-purple-500/10 to-pink-500/10"
            textColor="text-purple-600"
          />
        </div>
      )}

      {/* Ratings Snapshot */}
      {!isLoading && (
        <div className="flex items-center justify-between rounded-xl border border-sky-100 bg-white/85 p-4">
          <div>
            <h3 className="font-semibold text-lg">Your Rating</h3>
            <p className="text-sm text-muted-foreground">{stats?.ratingCount || 0} reviews</p>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="flex items-center gap-2">
               <span className="font-bold text-xl">{stats?.averageRating ? stats.averageRating : "-"}</span>
               <RatingStars value={stats?.averageRating || 0} />
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="space-y-3">
        <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          <Link href="/seller/listings">
            <Button
              variant="outline"
              className="w-full justify-start h-12 gap-3"
            >
              <Plus className="h-4 w-4 text-sky-600" />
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
              <ClipboardList className="h-4 w-4 text-sky-600" />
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
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-sky-200 bg-sky-50">
            <ChartNoAxesColumn className="h-4 w-4 text-sky-700" />
          </div>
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
  color,
  textColor,
}: {
  label: string;
  value: string;
  color: string;
  textColor: string;
}) {
  return (
    <div
      className={`rounded-xl border bg-gradient-to-br ${color} p-4 space-y-2`}
    >
      <div>
        <p className={`text-2xl font-bold ${textColor}`}>{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
