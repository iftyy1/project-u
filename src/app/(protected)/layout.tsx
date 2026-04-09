"use client";

import { useAuth } from "@/lib/auth-context";
import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-orange-50/50 to-white dark:from-neutral-950 dark:to-neutral-900">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Proxy will redirect to sign-in
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/50 to-white dark:from-neutral-950 dark:to-neutral-900">
      <AppHeader />
      <main className="max-w-2xl mx-auto px-4 pt-4 pb-24">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
