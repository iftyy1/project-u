"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogOut } from "lucide-react";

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
    <div className="space-y-7">
      {/* Profile Header */}
      <div className="flex flex-col items-center space-y-3 pt-4 text-center">
        <Avatar className="h-20 w-20 border-4 border-sky-200">
          <AvatarFallback className="bg-gradient-to-br from-sky-100 to-cyan-100 text-xl font-bold text-sky-700">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="font-heading text-2xl text-slate-900">{user?.name}</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
        <div className="grid w-full max-w-lg gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-sky-100 bg-white/80 px-3 py-2 text-sm text-slate-700">
            {user?.universityName}
          </div>
          <div className="rounded-lg border border-sky-100 bg-white/80 px-3 py-2 text-sm text-slate-700">
            {mode === "buyer" ? "Buyer mode" : "Seller mode"}
          </div>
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
            <form onSubmit={handleUpdateBkash} className="space-y-3 rounded-xl border border-sky-100 bg-white/85 p-4">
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
              <Button type="submit" disabled={isUpdating} className="w-full bg-gradient-to-r from-sky-500 to-cyan-500 text-white hover:from-sky-600 hover:to-cyan-600">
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
            <div className="rounded-xl border border-sky-100 bg-white/85 p-3 text-center">
              <p className="text-xl font-bold">{stats?.completedOrders || 0}</p>
              <p className="text-[10px] text-muted-foreground">Orders</p>
            </div>
            <div className="rounded-xl border border-sky-100 bg-white/85 p-3 text-center">
              <p className="text-xl font-bold">{stats?.activeListings || 0}</p>
              <p className="text-[10px] text-muted-foreground">Listings</p>
            </div>
            <div className="rounded-xl border border-sky-100 bg-white/85 p-3 text-center">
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
          className="w-full text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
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
