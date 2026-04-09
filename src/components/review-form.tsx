"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RatingStars } from "./rating-stars";

interface ReviewFormProps {
  orderId: number;
  sellerName: string;
  onSuccess: () => void;
}

export function ReviewForm({ orderId, sellerName, onSuccess }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError("Please select a rating from 1 to 5 stars.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/orders/${orderId}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, review }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to submit review");
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border bg-card p-5">
      <div>
        <h3 className="font-semibold text-lg">Rate Your Experience</h3>
        <p className="text-sm text-muted-foreground">
          How was the food from {sellerName}?
        </p>
      </div>

      <div className="flex flex-col items-center justify-center space-y-2 py-2">
        <RatingStars
          value={rating}
          onChange={setRating}
          interactive
          size="xl"
        />
        <span className="text-xs text-muted-foreground">
          {rating === 0
            ? "Tap a star to rate"
            : ["Terrible", "Poor", "Okay", "Good", "Excellent"][rating - 1]}
        </span>
      </div>

      <div className="space-y-2">
        <Textarea
          placeholder="Leave an optional review..."
          value={review}
          onChange={(e) => setReview(e.target.value)}
          maxLength={500}
          className="resize-none"
          rows={3}
        />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <Button
        type="submit"
        disabled={isLoading || rating === 0}
        className="w-full bg-amber-500 hover:bg-amber-600 text-white"
      >
        {isLoading ? "Submitting..." : "Submit Review"}
      </Button>
    </form>
  );
}
