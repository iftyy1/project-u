"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ListingForm } from "@/components/listing-form";
import { ListingCard, type ListingCardData } from "@/components/listing-card";
import { Plus, UtensilsCrossed } from "lucide-react";

type TabFilter = "active" | "inactive";

export default function SellerListingsPage() {
  const [listings, setListings] = useState<ListingCardData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<TabFilter>("active");
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const fetchListings = useCallback(async () => {
    try {
      const res = await fetch("/api/listings/mine");
      if (res.ok) {
        const data = await res.json();
        setListings(data.listings);
      }
    } catch (error) {
      console.error("Failed to fetch listings:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  async function toggleActive(id: number, currentlyActive: boolean) {
    setTogglingId(id);
    try {
      const res = await fetch(`/api/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentlyActive }),
      });
      if (res.ok) {
        setListings((prev) =>
          prev.map((l) =>
            l.id === id ? { ...l, isActive: !currentlyActive } : l
          )
        );
      }
    } catch (error) {
      console.error("Failed to toggle listing:", error);
    } finally {
      setTogglingId(null);
    }
  }

  const filtered = listings.filter((l) =>
    activeTab === "active" ? l.isActive : !l.isActive
  );

  if (showForm) {
    return (
      <div className="space-y-4">
        <h1 className="font-heading text-3xl text-slate-900">New Listing</h1>
        <ListingForm
          onSuccess={() => {
            setShowForm(false);
            setIsLoading(true);
            fetchListings();
          }}
          onCancel={() => setShowForm(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl text-slate-900">My Listings</h1>
          <p className="mt-1 text-sm text-slate-600">
            {listings.length} listing{listings.length !== 1 ? "s" : ""} total
          </p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="gap-1.5 bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25 hover:from-sky-600 hover:to-cyan-600"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New Listing</span>
          <span className="sm:hidden">New</span>
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-sky-100">
        {(["active", "inactive"] as TabFilter[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${
              activeTab === tab
                ? "border-sky-500 text-sky-700"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab}
            <span className="ml-2 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
              {
                listings.filter((l) =>
                  tab === "active" ? l.isActive : !l.isActive
                ).length
              }
            </span>
          </button>
        ))}
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        /* Empty state */
        <div className="text-center py-16 space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-sky-200 bg-sky-50 text-sky-700">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <h3 className="font-semibold text-lg">
            {activeTab === "active"
              ? "No active listings"
              : "No inactive listings"}
          </h3>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            {activeTab === "active"
              ? "Create your first food listing to start selling on campus."
              : "Deactivated listings will appear here."}
          </p>
          {activeTab === "active" && (
            <Button
              onClick={() => setShowForm(true)}
              className="mt-2 bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25 hover:from-sky-600 hover:to-cyan-600"
            >
              Create Your First Listing
            </Button>
          )}
        </div>
      ) : (
        /* Listings Grid */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              showSeller={false}
              actionSlot={
                <Button
                  size="sm"
                  variant={listing.isActive ? "outline" : "default"}
                  onClick={() => toggleActive(listing.id, listing.isActive)}
                  disabled={togglingId === listing.id}
                  className={`text-xs h-7 ${
                    !listing.isActive
                      ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                      : ""
                  }`}
                >
                  {togglingId === listing.id
                    ? "..."
                    : listing.isActive
                    ? "Deactivate"
                    : "Activate"}
                </Button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
