"use client";

import { useEffect, useMemo, useState } from "react";
import { UNIVERSITIES } from "@/lib/universities";

interface LiveFeedItem {
  id: number;
  name: string;
  price: string;
  campusZone: string;
  createdAt: string;
  universityName: string;
}

function timeAgo(input: string) {
  const now = Date.now();
  const created = new Date(input).getTime();
  const diff = Math.max(0, now - created);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} mins ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function LiveFeedSection() {
  const [feed, setFeed] = useState<LiveFeedItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function fetchFeed() {
      try {
        const res = await fetch("/api/listings/live", { cache: "no-store" });
        const contentType = res.headers.get("content-type") ?? "";
        if (!res.ok || !contentType.includes("application/json")) {
          if (mounted) setIsLoading(false);
          return;
        }
        const data = (await res.json()) as { feed?: LiveFeedItem[] };
        if (mounted) {
          setFeed(data.feed ?? []);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Failed to fetch live feed:", error);
        if (mounted) setIsLoading(false);
      }
    }

    fetchFeed();
    const timer = setInterval(fetchFeed, 60 * 60 * 1000);

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  const orderedFeed = useMemo(() => {
    const byUniversity = new Map(feed.map((item) => [item.universityName, item]));
    return UNIVERSITIES.map((u) => byUniversity.get(u.name)).filter(Boolean) as LiveFeedItem[];
  }, [feed]);

  return (
    <section className="mx-auto w-full max-w-xl rounded-3xl border border-white/90 bg-white/88 p-5 shadow-2xl shadow-sky-900/10 backdrop-blur">
      <div className="mb-5">
        <p className="font-heading text-2xl text-slate-900">Today on campuses</p>
        <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-500">
          Live feed, one listing from each university
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="h-7 w-7 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        </div>
      ) : orderedFeed.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          No live listings are available yet.
        </p>
      ) : (
        <div className="space-y-3">
          {orderedFeed.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-3"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-900">{item.name}</p>
                <p className="truncate text-sm text-slate-600">
                  {item.universityName}
                </p>
              </div>
              <div className="text-right text-sm text-slate-600">
                <p className="font-medium text-sky-700">৳{item.price}</p>
                <p>{timeAgo(item.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
