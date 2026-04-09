"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const CAMPUS_ZONES = [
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

const TIME_SLOTS = [
  "8:00 AM - 9:00 AM",
  "9:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "12:00 PM - 1:00 PM",
  "1:00 PM - 2:00 PM",
  "2:00 PM - 3:00 PM",
  "3:00 PM - 4:00 PM",
  "4:00 PM - 5:00 PM",
  "5:00 PM - 6:00 PM",
  "6:00 PM - 7:00 PM",
  "7:00 PM - 8:00 PM",
];

interface ListingFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function ListingForm({ onSuccess, onCancel }: ListingFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [showNutrition, setShowNutrition] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    quantity: 1,
    campusZone: "",
    availableTimeSlots: [] as string[],
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
  });

  function updateField(field: string, value: string | number | string[]) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  }

  function toggleTimeSlot(slot: string) {
    setForm((prev) => ({
      ...prev,
      availableTimeSlots: prev.availableTimeSlots.includes(slot)
        ? prev.availableTimeSlots.filter((s) => s !== slot)
        : [...prev.availableTimeSlots, slot],
    }));
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB");
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Upload image first (if any)
      let imageUrl: string | null = null;
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (!uploadRes.ok) {
          const uploadErr = await uploadRes.json();
          throw new Error(uploadErr.error || "Image upload failed");
        }
        const uploadData = await uploadRes.json();
        imageUrl = uploadData.imageUrl;
      }

      // Create listing
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          price: form.price,
          imageUrl,
          quantity: form.quantity,
          campusZone: form.campusZone,
          availableTimeSlots: form.availableTimeSlots,
          calories: form.calories ? parseInt(form.calories) : null,
          protein: form.protein || null,
          carbs: form.carbs || null,
          fat: form.fat || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.details) {
          const firstError = Object.values(data.details).flat()[0];
          throw new Error(firstError as string || "Validation failed");
        }
        throw new Error(data.error || "Failed to create listing");
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Image Upload */}
      <div className="space-y-2">
        <Label>Photo</Label>
        <div
          onClick={() => fileInputRef.current?.click()}
          className="relative w-full h-48 rounded-xl border-2 border-dashed border-muted-foreground/25 hover:border-emerald-400 transition-colors cursor-pointer overflow-hidden flex items-center justify-center bg-muted/30"
        >
          {imagePreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imagePreview}
              alt="Preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center space-y-2">
              <span className="text-3xl">📸</span>
              <p className="text-sm text-muted-foreground">
                Tap to add a photo
              </p>
            </div>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleImageChange}
          className="hidden"
        />
      </div>

      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="listing-name">Food Name *</Label>
        <Input
          id="listing-name"
          placeholder="e.g. Homemade Biryani"
          value={form.name}
          onChange={(e) => updateField("name", e.target.value)}
          disabled={isLoading}
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="listing-desc">Description *</Label>
        <textarea
          id="listing-desc"
          placeholder="Describe your food item, ingredients, serving size..."
          value={form.description}
          onChange={(e) => updateField("description", e.target.value)}
          disabled={isLoading}
          rows={3}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
        />
      </div>

      {/* Price + Quantity */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="listing-price">Price (৳) *</Label>
          <Input
            id="listing-price"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={form.price}
            onChange={(e) => updateField("price", e.target.value)}
            disabled={isLoading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="listing-qty">Quantity *</Label>
          <Input
            id="listing-qty"
            type="number"
            min={1}
            max={100}
            value={form.quantity}
            onChange={(e) =>
              updateField("quantity", parseInt(e.target.value) || 1)
            }
            disabled={isLoading}
          />
        </div>
      </div>

      {/* Campus Zone */}
      <div className="space-y-2">
        <Label>Pickup Zone *</Label>
        <Select
          value={form.campusZone}
          onValueChange={(v) => v && updateField("campusZone", v)}
          disabled={isLoading}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a campus zone" />
          </SelectTrigger>
          <SelectContent>
            {CAMPUS_ZONES.map((zone) => (
              <SelectItem key={zone} value={zone}>
                {zone}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Time Slots */}
      <div className="space-y-2">
        <Label>Available Time Slots *</Label>
        <p className="text-xs text-muted-foreground">Select when buyers can pick up</p>
        <div className="flex flex-wrap gap-2">
          {TIME_SLOTS.map((slot) => {
            const isSelected = form.availableTimeSlots.includes(slot);
            return (
              <Badge
                key={slot}
                variant={isSelected ? "default" : "secondary"}
                className={`cursor-pointer transition-all text-xs px-2.5 py-1 ${
                  isSelected
                    ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                    : "hover:bg-muted"
                }`}
                onClick={() => toggleTimeSlot(slot)}
              >
                {slot}
              </Badge>
            );
          })}
        </div>
      </div>

      {/* Nutrition Toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowNutrition(!showNutrition)}
          className="text-sm text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
        >
          {showNutrition ? "▾ Hide" : "▸ Add"} Nutrition Info (optional)
        </button>

        {showNutrition && (
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div className="space-y-1">
              <Label htmlFor="listing-cal" className="text-xs">Calories</Label>
              <Input
                id="listing-cal"
                type="number"
                placeholder="kcal"
                value={form.calories}
                onChange={(e) => updateField("calories", e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="listing-protein" className="text-xs">Protein (g)</Label>
              <Input
                id="listing-protein"
                type="text"
                inputMode="decimal"
                placeholder="0.0"
                value={form.protein}
                onChange={(e) => updateField("protein", e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="listing-carbs" className="text-xs">Carbs (g)</Label>
              <Input
                id="listing-carbs"
                type="text"
                inputMode="decimal"
                placeholder="0.0"
                value={form.carbs}
                onChange={(e) => updateField("carbs", e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="listing-fat" className="text-xs">Fat (g)</Label>
              <Input
                id="listing-fat"
                type="text"
                inputMode="decimal"
                placeholder="0.0"
                value={form.fat}
                onChange={(e) => updateField("fat", e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Creating...
            </span>
          ) : (
            "Create Listing"
          )}
        </Button>
      </div>
    </form>
  );
}
