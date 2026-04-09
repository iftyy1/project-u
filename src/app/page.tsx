"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";

export default function LandingPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && user) {
      router.push("/feed");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-orange-200/40 dark:bg-orange-900/15 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-amber-200/40 dark:bg-amber-900/15 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-100/30 dark:bg-orange-900/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🍽️</span>
            <span className="font-bold text-xl bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
              CampusEats
            </span>
          </div>
          <Link href="/sign-in">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              Sign In
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-md space-y-8">
          {/* Floating food emojis */}
          <div className="relative h-24 mb-4">
            <span className="absolute left-1/2 -translate-x-1/2 top-0 text-6xl animate-bounce" style={{ animationDelay: "0s", animationDuration: "3s" }}>
              🍕
            </span>
            <span className="absolute left-1/4 top-4 text-4xl animate-bounce" style={{ animationDelay: "0.5s", animationDuration: "2.5s" }}>
              🍔
            </span>
            <span className="absolute right-1/4 top-4 text-4xl animate-bounce" style={{ animationDelay: "1s", animationDuration: "2.8s" }}>
              🥗
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
              <span className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 bg-clip-text text-transparent">
                Buy & Sell Food
              </span>
              <br />
              <span className="text-foreground">On Campus</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-sm mx-auto leading-relaxed">
              Your campus food marketplace. Order homemade meals from fellow students or sell your own.
            </p>
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/sign-up" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-xl shadow-orange-500/25 text-base h-12 rounded-xl transition-all duration-200 hover:shadow-2xl hover:shadow-orange-500/30 hover:-translate-y-0.5"
              >
                Get Started
              </Button>
            </Link>
            <Link href="/sign-in" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="lg"
                className="w-full h-12 rounded-xl text-base border-2 transition-all duration-200 hover:-translate-y-0.5"
              >
                I have an account
              </Button>
            </Link>
          </div>

          {/* Features */}
          <div className="grid grid-cols-3 gap-4 pt-8">
            {[
              { emoji: "🏫", label: "Campus Only" },
              { emoji: "⚡", label: "Pre-order" },
              { emoji: "💰", label: "bKash Pay" },
            ].map((feature) => (
              <div
                key={feature.label}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/50 dark:bg-neutral-800/50 backdrop-blur-sm border border-white/60 dark:border-neutral-700/60"
              >
                <span className="text-2xl">{feature.emoji}</span>
                <span className="text-xs font-medium text-muted-foreground">
                  {feature.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center">
        <p className="text-xs text-muted-foreground">
          Built for students, by students 🎓
        </p>
      </footer>
    </div>
  );
}
