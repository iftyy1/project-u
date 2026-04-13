"use client";

import { useState, useEffect, type ComponentType } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { ListingCard, type ListingCardData } from "@/components/listing-card";
import { Input } from "@/components/ui/input";
import { Search, Plus, ClipboardList, UtensilsCrossed, Store } from "lucide-react";
import Link from "next/link";

const CAMPUS_ZONES = [
  "All",
  "Main Cafeteria",
  "Library Area",
  "Student Center",
  "Engineering Building",
  "Business Building",
  "Science Block",
  "Arts Faculty",
  "Main Gate",
  "Dormitory Area",
  "Sports Complex",
];

export default function FeedPage() {
  const { user, mode } = useAuth();

  return (
    <div className="space-y-8">
      {/* Welcome Card */}
      <div
        className={`rounded-2xl p-6 shadow-md transition-all duration-300 ${
          mode === "buyer"
            ? "border border-sky-100 bg-gradient-to-br from-sky-50 to-cyan-50"
            : "border border-teal-100 bg-gradient-to-br from-teal-50 to-cyan-50"
        }`}
      >
        <p className="text-sm text-slate-600">Welcome back</p>
        <h1 className="mt-1 font-heading text-3xl text-slate-900">{user?.name}</h1>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-white/80 bg-white/75 px-3 py-2 text-sm text-slate-700">
            {user?.universityName}
          </div>
          <div className="rounded-lg border border-white/80 bg-white/75 px-3 py-2 text-sm text-slate-700">
            {mode === "buyer" ? "Buyer mode" : "Seller mode"}
          </div>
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
  const [searchQuery, setSearchQuery] = useState("");
  const [activeZone, setActiveZone] = useState("All");

  // Debounced search term
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    async function fetchListings() {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (debouncedSearch) params.append("search", debouncedSearch);
        if (activeZone !== "All") params.append("zone", activeZone);

        const res = await fetch(`/api/listings?${params.toString()}`);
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
  }, [debouncedSearch, activeZone]);

  return (
    <div className="space-y-5">
      {/* Quick actions */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <QuickAction
          icon={Search}
          title="Browse Food"
          description="Find meals near you"
          href="/feed"
        />
        <QuickAction
          icon={ClipboardList}
          title="My Orders"
          description="Track your orders"
          href="/orders"
        />
      </div>

      {/* Search & Filters */}
      <div className="sticky top-[58px] md:top-0 z-10 space-y-3 border-b border-sky-100 bg-background/95 py-2 backdrop-blur">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search for biryani, burgers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-background"
          />
        </div>
        <div className="flex overflow-x-auto pb-2 gap-2 snap-x scrollbar-hide">
          {CAMPUS_ZONES.map((zone) => (
            <button
              key={zone}
              className={`snap-start whitespace-nowrap cursor-pointer transition-colors ${
                activeZone === zone 
                  ? "rounded-full bg-sky-500 px-3 py-1.5 text-sm text-white hover:bg-sky-600"
                  : "rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 hover:border-sky-200 hover:text-sky-700"
              }`}
              onClick={() => setActiveZone(zone)}
            >
              {zone}
            </button>
          ))}
        </div>
      </div>

      {/* Listings */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-sky-200 bg-sky-50 text-sky-700">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <h3 className="font-semibold text-lg">No listings yet</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            Food listings from your university will appear here. Check back soon!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="font-semibold">Available Now</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
    <div className="space-y-5">
      {/* Quick actions */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <QuickAction
          icon={Plus}
          title="New Listing"
          description="Add a food item"
          href="/seller/listings"
        />
        <QuickAction
          icon={ClipboardList}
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
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-sky-200 bg-sky-50 text-sky-700">
            <Store className="h-5 w-5" />
          </div>
          <h3 className="font-semibold text-lg">Start selling!</h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            Create your first listing to start selling food on campus
          </p>
          <Link href="/seller/listings">
            <Button className="mt-2 bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25 hover:from-sky-600 hover:to-cyan-600">
              Create First Listing
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

function QuickAction({
  icon: Icon,
  title,
  description,
  href,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group space-y-1 rounded-xl border border-slate-200 bg-card p-4 transition-colors hover:border-sky-200"
    >
      <Icon className="inline-block h-5 w-5 text-sky-600 transition-transform group-hover:scale-105" />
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
