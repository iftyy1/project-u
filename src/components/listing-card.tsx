"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "@/components/rating-stars";

export interface ListingCardData {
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
  sellerRating?: number | null;
}

interface ListingCardProps {
  listing: ListingCardData;
  showSeller?: boolean;
  actionSlot?: React.ReactNode;
}

export function ListingCard({
  listing,
  showSeller = true,
  actionSlot,
}: ListingCardProps) {
  const hasNutrition =
    listing.calories || listing.protein || listing.carbs || listing.fat;

  return (
    <div className="rounded-xl border bg-card overflow-hidden hover:shadow-md transition-shadow group">
      {/* Image */}
      <Link href={`/listing/${listing.id}`}>
        <div className="relative w-full h-40 bg-muted overflow-hidden">
          {listing.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={listing.imageUrl}
              alt={listing.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-5xl opacity-50">🍽️</span>
            </div>
          )}
          {/* Price badge */}
          <div className="absolute top-2 right-2">
            <Badge className="bg-black/70 backdrop-blur-sm text-white border-0 text-sm font-bold px-2.5">
              ৳{listing.price}
            </Badge>
          </div>
          {/* Inactive badge */}
          {!listing.isActive && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Badge variant="secondary" className="text-sm">
                Inactive
              </Badge>
            </div>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="p-3 space-y-2">
        <Link href={`/listing/${listing.id}`}>
          <h3 className="font-semibold text-sm line-clamp-1 hover:text-orange-600 transition-colors">
            {listing.name}
          </h3>
        </Link>
        <p className="text-xs text-muted-foreground line-clamp-2">
          {listing.description}
        </p>

        {/* Meta */}
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="secondary" className="text-[10px] px-1.5">
            📍 {listing.campusZone}
          </Badge>
          <Badge variant="secondary" className="text-[10px] px-1.5">
            📦 {listing.quantity} left
          </Badge>
        </div>

        {/* Nutrition */}
        {hasNutrition && (
          <div className="flex gap-2 text-[10px] text-muted-foreground">
            {listing.calories && <span>🔥 {listing.calories}kcal</span>}
            {listing.protein && <span>💪 {listing.protein}g</span>}
            {listing.carbs && <span>🌾 {listing.carbs}g</span>}
            {listing.fat && <span>🥑 {listing.fat}g</span>}
          </div>
        )}

        {/* Seller + Actions */}
        <div className="flex items-center justify-between pt-1">
          {showSeller && (
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <span>
                by{" "}
                <Link
                  href={`/seller/${listing.sellerId}`}
                  className="font-medium hover:text-emerald-600 hover:underline transition-colors"
                >
                  {listing.sellerName}
                </Link>
              </span>
              {listing.sellerRating ? (
                <div className="flex items-center text-[10px] text-amber-500 font-medium ml-1">
                  ★ {listing.sellerRating}
                </div>
              ) : null}
            </div>
          )}
          {actionSlot && <div>{actionSlot}</div>}
        </div>
      </div>
    </div>
  );
}
