"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListingCard, type ListingCardData } from "@/components/listing-card";
import Link from "next/link";

export default function FeedPage() {
  const { user, mode } = useAuth();

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <div
        className={`rounded-2xl p-6 text-white shadow-xl transition-all duration-300 ${
          mode === "buyer"
            ? "bg-gradient-to-br from-orange-500 to-amber-500 shadow-orange-500/20"
            : "bg-gradient-to-br from-emerald-500 to-teal-500 shadow-emerald-500/20"
        }`}
      >
        <p className="text-white/80 text-sm">Welcome back 👋</p>
        <h1 className="text-2xl font-bold mt-1">{user?.name}</h1>
        <div className="flex items-center gap-2 mt-3">
          <Badge
            variant="secondary"
            className="bg-white/20 text-white border-0 hover:bg-white/30"
          >
            🏫 {user?.universityName}
          </Badge>
          <Badge
            variant="secondary"
            className="bg-white/20 text-white border-0 hover:bg-white/30"
          >
            {mode === "buyer" ? "🛒 Buyer" : "👨‍🍳 Seller"}
          </Badge>
        </div>
      </div>

      {/* Mode-specific content */}
      {mode === "buyer" ? <BuyerFeed /> : <SellerFeed />}
    </div>
  );
}

function BuyerFeed() {
  const [listings, setListings] = useState<ListingCardData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchListings() {
      try {
        const res = await fetch("/api/listings");
        if (res.ok) {
          const data = await res.json();
          setListings(data.listings);
        }
      } catch (error) {
        console.error("Failed to fetch listings:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchListings();
  }, []);

  return (
    <div className="space-y-4">
      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <QuickAction
          emoji="🔍"
          title="Browse Food"
          description="Find meals near you"
          href="/feed"
        />
        <QuickAction
          emoji="📋"
          title="My Orders"
          description="Track your orders"
          href="/orders"
        />
      </div>

      {/* Listings */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <div className="text-5xl">🍕</div>
          <h3 className="font-semibold text-lg">No listings yet</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            Food listings from your university will appear here. Check back soon!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="font-semibold">Available Now</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SellerFeed() {
  const [stats, setStats] = useState({ active: 0, pending: 0 });

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/listings/mine");
        if (res.ok) {
          const data = await res.json();
          setStats({
            active: data.listings.filter(
              (l: ListingCardData) => l.isActive
            ).length,
            pending: 0,
          });
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      }
    }
    fetchStats();
  }, []);

  return (
    <div className="space-y-4">
      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <QuickAction
          emoji="➕"
          title="New Listing"
          description="Add a food item"
          href="/seller/listings"
        />
        <QuickAction
          emoji="📦"
          title="Orders"
          description="Manage orders"
          href="/seller/orders"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Active Listings" value={String(stats.active)} />
        <StatCard label="Pending Orders" value={String(stats.pending)} />
        <StatCard label="Total Sales" value="৳0" />
      </div>

      {/* CTA */}
      {stats.active === 0 && (
        <div className="text-center py-8 space-y-3">
          <div className="text-5xl">📦</div>
          <h3 className="font-semibold text-lg">Start selling!</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            Create your first listing to start selling food on campus
          </p>
          <Link href="/seller/listings">
            <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25 mt-2">
              Create First Listing
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

function QuickAction({
  emoji,
  title,
  description,
  href,
}: {
  emoji: string;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-xl border bg-card p-4 space-y-1 hover:border-orange-200 dark:hover:border-orange-800 transition-colors group"
    >
      <span className="text-2xl group-hover:scale-110 transition-transform inline-block">
        {emoji}
      </span>
      <h3 className="font-semibold text-sm">{title}</h3>
      <p className="text-xs text-muted-foreground">{description}</p>
    </Link>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-3 text-center">
      <p className="text-xl font-bold">{value}</p>
      <p className="text-[10px] text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}
