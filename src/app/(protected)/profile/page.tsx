"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ProfilePage() {
  const { user, mode, signOut } = useAuth();
  const [bkashNumber, setBkashNumber] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (user?.bkashNumber) {
      setBkashNumber(user.bkashNumber);
    }
  }, [user]);

  useEffect(() => {
    if (mode === "seller") {
      fetch("/api/seller/stats")
        .then((res) => res.json())
        .then((data) => setStats(data))
        .catch(console.error);
    }
  }, [mode]);

  async function handleUpdateBkash(e: React.FormEvent) {
    e.preventDefault();
    setIsUpdating(true);
    setUpdateMessage("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bkashNumber }),
      });
      if (res.ok) {
        setUpdateMessage("Updated successfully!");
        // The auth context will refresh the user session on next load, 
        // to forcefully refresh we could do a window.location.reload()
        setTimeout(() => window.location.reload(), 1000);
      } else {
        setUpdateMessage("Failed to update.");
      }
    } catch {
      setUpdateMessage("Something went wrong.");
    } finally {
      setIsUpdating(false);
    }
  }

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ?? "?";

  const joinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="flex flex-col items-center text-center space-y-3 pt-4">
        <Avatar className="h-20 w-20 border-4 border-orange-200 dark:border-orange-800">
          <AvatarFallback className="bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900 dark:to-amber-900 text-orange-700 dark:text-orange-300 text-xl font-bold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-xl font-bold">{user?.name}</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
        <div className="flex gap-2">
          <Badge
            variant="secondary"
            className="bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300"
          >
            🏫 {user?.universityName}
          </Badge>
          <Badge
            variant="secondary"
            className={
              mode === "buyer"
                ? "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300"
                : "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
            }
          >
            {mode === "buyer" ? "🛒 Buyer" : "👨‍🍳 Seller"}
          </Badge>
        </div>
      </div>

      <Separator />

      {/* Profile Details */}
      <div className="space-y-4">
        <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
          Account Details
        </h2>
        <div className="space-y-3">
          <ProfileRow label="Full Name" value={user?.name ?? ""} />
          <ProfileRow label="Email" value={user?.email ?? ""} />
          <ProfileRow
            label="University"
            value={user?.universityName ?? ""}
          />
          <ProfileRow
            label="Email Domain"
            value={`@${user?.universityDomain ?? ""}`}
          />
          <ProfileRow label="bKash Number" value={user?.bkashNumber || "Not Set"} />
          <ProfileRow label="Member Since" value={joinDate} />
        </div>
      </div>

      {mode === "seller" && (
        <>
          <Separator />
          {/* Payment Settings */}
          <div className="space-y-4">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
              Payment Settings
            </h2>
            <form onSubmit={handleUpdateBkash} className="space-y-3 rounded-xl border bg-card p-4">
              <div className="space-y-2">
                <Label htmlFor="bkash">bKash Number (For receiving payments)</Label>
                <Input
                  id="bkash"
                  placeholder="e.g. 01712345678"
                  value={bkashNumber}
                  onChange={(e) => setBkashNumber(e.target.value)}
                />
              </div>
              {updateMessage && (
                <p className={`text-sm ${updateMessage.includes("success") ? "text-green-600" : "text-red-600"}`}>
                  {updateMessage}
                </p>
              )}
              <Button type="submit" disabled={isUpdating} className="w-full bg-pink-600 hover:bg-pink-700 text-white">
                {isUpdating ? "Saving..." : "Save bKash Number"}
              </Button>
            </form>
          </div>
        </>
      )}

      <Separator />

      {/* Stats */}
      {mode === "seller" && (
        <div className="space-y-4">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
            Seller Activity
          </h2>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border bg-card p-3 text-center">
              <p className="text-xl font-bold">{stats?.completedOrders || 0}</p>
              <p className="text-[10px] text-muted-foreground">Orders</p>
            </div>
            <div className="rounded-xl border bg-card p-3 text-center">
              <p className="text-xl font-bold">{stats?.activeListings || 0}</p>
              <p className="text-[10px] text-muted-foreground">Listings</p>
            </div>
            <div className="rounded-xl border bg-card p-3 text-center">
              <p className="text-xl font-bold">{stats?.averageRating || "—"}</p>
              <p className="text-[10px] text-muted-foreground">Rating</p>
            </div>
          </div>
        </div>
      )}

      <Separator />

      {/* Actions */}
      <div className="space-y-3 pb-4">
        <Button
          variant="outline"
          onClick={signOut}
          className="w-full text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
        >
          🚪 Sign Out
        </Button>
      </div>
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right max-w-[60%] truncate">
        {value}
      </span>
    </div>
  );
}
