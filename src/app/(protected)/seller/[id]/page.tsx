"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ListingCard, type ListingCardData } from "@/components/listing-card";
import { RatingStars } from "@/components/rating-stars";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User, Calendar, MapPin, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface SellerReview {
  id: number;
  rating: number;
  review: string | null;
  createdAt: string;
  buyerName: string;
}

interface SellerInfo {
  id: number;
  name: string;
  universityName: string;
  createdAt: string;
  totalActiveListings: number;
  reviewCount: number;
  averageRating: number;
}

interface SellerProfileData {
  seller: SellerInfo;
  listings: ListingCardData[];
  reviews: SellerReview[];
}

export default function PublicSellerProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState<SellerProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"listings" | "reviews">("listings");

  useEffect(() => {
    async function fetchSellerProfile() {
      try {
        const res = await fetch(`/api/seller/${id}`);
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || "Failed to fetch profile");
        }
        const profileData = await res.json();
        setData(profileData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    if (id) {
      fetchSellerProfile();
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center py-20 space-y-4">
        <div className="text-5xl">🚫</div>
        <h2 className="text-xl font-bold">Seller Not Found</h2>
        <p className="text-muted-foreground">{error}</p>
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  const { seller, listings, reviews } = data;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Back Button */}
      <button
        onClick={() => router.back()}
        className="flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> Back
      </button>

      {/* Seller Banner */}
      <div className="rounded-2xl p-6 shadow-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10">
          <User className="w-32 h-32" />
        </div>
        
        <div className="relative z-10 space-y-4">
          <div>
            <h1 className="text-3xl font-bold">{seller.name}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-3">
              <Badge className="bg-white/20 text-white border-0 hover:bg-white/30 backdrop-blur-sm">
                <MapPin className="w-3 h-3 mr-1" /> {seller.universityName}
              </Badge>
              <Badge className="bg-white/20 text-white border-0 hover:bg-white/30 backdrop-blur-sm">
                <Calendar className="w-3 h-3 mr-1" /> Joined {new Date(seller.createdAt).toLocaleDateString()}
              </Badge>
            </div>
          </div>

          <div className="flex gap-6 pt-2">
            <div className="space-y-1">
              <p className="text-sm text-emerald-50">Rating</p>
              <div className="flex items-center gap-1.5 font-bold text-xl">
                <span>{seller.averageRating > 0 ? seller.averageRating : "-"}</span>
                <RatingStars value={seller.averageRating > 0 ? seller.averageRating : 0} size="sm" />
                <span className="text-sm font-normal text-emerald-100">({seller.reviewCount})</span>
              </div>
            </div>
            <div className="w-px bg-white/20" />
            <div className="space-y-1">
              <p className="text-sm text-emerald-50">Items</p>
              <div className="flex items-center gap-1.5 font-bold text-xl">
                <Package className="w-5 h-5 opacity-75" />
                {seller.totalActiveListings}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-muted">
        <button
          className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
            activeTab === "listings"
              ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"
          }`}
          onClick={() => setActiveTab("listings")}
        >
          Active Listings ({listings.length})
        </button>
        <button
          className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
            activeTab === "reviews"
              ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/30"
          }`}
          onClick={() => setActiveTab("reviews")}
        >
          Reviews ({reviews.length})
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {activeTab === "listings" ? (
          listings.length === 0 ? (
            <div className="text-center py-10 space-y-3 bg-muted/30 rounded-xl border border-dashed">
              <div className="text-4xl opacity-50">📦</div>
              <p className="text-sm text-muted-foreground">This seller has no active listings.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )
        ) : (
          reviews.length === 0 ? (
            <div className="text-center py-10 space-y-3 bg-muted/30 rounded-xl border border-dashed">
              <div className="text-4xl opacity-50">⭐</div>
              <p className="text-sm text-muted-foreground">No reviews yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="p-4 rounded-xl border bg-card space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm">{r.buyerName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <RatingStars value={r.rating} size="sm" />
                  </div>
                  {r.review && (
                    <p className="text-sm text-card-foreground/90 mt-1 italic leading-relaxed">
                      "{r.review}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
