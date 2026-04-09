"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ListingDetail {
  id: number;
  name: string;
  description: string;
  price: string;
  imageUrl: string | null;
  quantity: number;
  campusZone: string;
  availableTimeSlots: string[];
  protein: string | null;
  carbs: string | null;
  fat: string | null;
  calories: number | null;
  isActive: boolean;
  createdAt: string;
  sellerId: number;
  sellerName: string;
  sellerEmail: string;
  universityName: string;
  sellerRating?: number | null;
}

export default function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, mode } = useAuth();
  const router = useRouter();
  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [orderQty, setOrderQty] = useState(1);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderError, setOrderError] = useState("");

  useEffect(() => {
    async function fetchListing() {
      try {
        const res = await fetch(`/api/listings/${id}`);
        if (res.ok) {
          const data = await res.json();
          setListing(data.listing);
        } else {
          const data = await res.json();
          setError(data.error || "Failed to load listing");
        }
      } catch {
        setError("Failed to load listing");
      } finally {
        setIsLoading(false);
      }
    }
    fetchListing();
  }, [id]);

  async function handleOrder() {
    if (!listing || !selectedSlot) return;
    setIsOrdering(true);
    setOrderError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          quantity: orderQty,
          selectedTimeSlot: selectedSlot,
          campusZone: listing.campusZone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to place order");
      }

      router.push(`/order/${data.order.id}`);
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsOrdering(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="text-center py-16 space-y-3">
        <div className="text-5xl">😕</div>
        <h3 className="font-semibold text-lg">{error || "Listing not found"}</h3>
        <Link href="/feed">
          <Button variant="outline" className="mt-2">
            Back to Feed
          </Button>
        </Link>
      </div>
    );
  }

  const hasNutrition =
    listing.calories || listing.protein || listing.carbs || listing.fat;
  const isOwner = user?.id === listing.sellerId;
  const canOrder = mode === "buyer" && !isOwner && listing.isActive && listing.quantity > 0;
  const totalPrice = (parseFloat(listing.price) * orderQty).toFixed(2);

  return (
    <div className="space-y-6 -mx-4 -mt-4">
      {/* Image */}
      <div className="relative w-full h-56 sm:h-72 bg-muted">
        {listing.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.imageUrl}
            alt={listing.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-7xl opacity-30">🍽️</span>
          </div>
        )}
        <Link
          href={mode === "buyer" ? "/feed" : "/seller/listings"}
          className="absolute top-4 left-4 h-8 w-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white text-sm hover:bg-black/70 transition-colors"
        >
          ←
        </Link>
      </div>

      <div className="px-4 space-y-5">
        {/* Title + Price */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{listing.name}</h1>
            <div className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
              <span>
                by{" "}
                <Link
                  href={`/seller/${listing.sellerId}`}
                  className="font-medium hover:text-orange-600 hover:underline transition-colors"
                >
                  {listing.sellerName}
                </Link>
              </span>
              {listing.sellerRating ? (
                <span className="text-amber-500 font-medium ml-1 flex items-center text-xs">
                  ★ {listing.sellerRating}
                </span>
              ) : null}
            </div>
          </div>
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400 shrink-0">
            ৳{listing.price}
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">📍 {listing.campusZone}</Badge>
          <Badge variant="secondary">📦 {listing.quantity} available</Badge>
          {!listing.isActive && (
            <Badge variant="destructive">Inactive</Badge>
          )}
        </div>

        {/* Description */}
        <div>
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-2">
            Description
          </h2>
          <p className="text-sm leading-relaxed">{listing.description}</p>
        </div>

        {/* Nutrition */}
        {hasNutrition && (
          <div>
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-2">
              Nutrition Info
            </h2>
            <div className="grid grid-cols-4 gap-2">
              {listing.calories && (
                <NutritionBadge label="Calories" value={`${listing.calories}`} unit="kcal" emoji="🔥" />
              )}
              {listing.protein && (
                <NutritionBadge label="Protein" value={listing.protein} unit="g" emoji="💪" />
              )}
              {listing.carbs && (
                <NutritionBadge label="Carbs" value={listing.carbs} unit="g" emoji="🌾" />
              )}
              {listing.fat && (
                <NutritionBadge label="Fat" value={listing.fat} unit="g" emoji="🥑" />
              )}
            </div>
          </div>
        )}

        {/* Order Section (Buyer only) */}
        {canOrder && (
          <div className="space-y-4 rounded-xl border bg-card p-4">
            <h2 className="font-semibold">Place Order</h2>

            {/* Time Slot Selection */}
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Select pickup time:</p>
              <div className="flex flex-wrap gap-2">
                {listing.availableTimeSlots.map((slot) => (
                  <Badge
                    key={slot}
                    variant={selectedSlot === slot ? "default" : "secondary"}
                    className={`cursor-pointer text-xs px-2.5 py-1 transition-all ${
                      selectedSlot === slot
                        ? "bg-orange-500 hover:bg-orange-600 text-white"
                        : "hover:bg-muted"
                    }`}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    🕐 {slot}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Quantity:</p>
              <div className="flex items-center gap-3">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setOrderQty(Math.max(1, orderQty - 1))}
                  disabled={orderQty <= 1}
                >
                  −
                </Button>
                <span className="font-bold text-lg w-8 text-center">
                  {orderQty}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setOrderQty(Math.min(listing.quantity, orderQty + 1))
                  }
                  disabled={orderQty >= listing.quantity}
                >
                  +
                </Button>
                <span className="text-sm text-muted-foreground ml-2">
                  Total: <span className="font-bold text-foreground">৳{totalPrice}</span>
                </span>
              </div>
            </div>

            {orderError && (
              <div className="rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400">
                {orderError}
              </div>
            )}

            <Button
              onClick={handleOrder}
              disabled={!selectedSlot || isOrdering}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg shadow-orange-500/25 h-12 text-base font-semibold"
            >
              {isOrdering ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Placing Order...
                </span>
              ) : (
                `🛒 Order Now — ৳${totalPrice}`
              )}
            </Button>
          </div>
        )}

        {/* Owner / Unavailable states */}
        {isOwner && (
          <Link href="/seller/listings">
            <Button variant="outline" className="w-full">
              Manage My Listings
            </Button>
          </Link>
        )}
        {!canOrder && !isOwner && (
          <Button disabled className="w-full h-12">
            {listing.quantity === 0 ? "Sold Out" : "Currently Unavailable"}
          </Button>
        )}
      </div>
    </div>
  );
}

function NutritionBadge({
  label,
  value,
  unit,
  emoji,
}: {
  label: string;
  value: string;
  unit: string;
  emoji: string;
}) {
  return (
    <div className="rounded-lg border bg-card p-2 text-center">
      <p className="text-lg">{emoji}</p>
      <p className="font-bold text-sm">
        {value}
        <span className="text-xs text-muted-foreground">{unit}</span>
      </p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
