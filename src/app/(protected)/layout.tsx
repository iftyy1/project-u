"use client";

import { useAuth } from "@/lib/auth-context";
import { BottomNav } from "@/components/bottom-nav";
import { DesktopSideNav } from "@/components/desktop-side-nav";
import { MobileHeader } from "@/components/mobile-header";
import { ChatNotifications } from "@/components/chat-notifications";
import { NotificationProvider } from "@/lib/notification-context";
import { usePathname } from "next/navigation";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const isFeedLikePage =
    pathname === "/feed" || pathname.startsWith("/seller/") || pathname === "/orders";

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-50/70 to-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <NotificationProvider>
    <div className="min-h-screen bg-gradient-to-b from-sky-50/70 to-white">
      {/* Mobile-only header */}
      <MobileHeader />

      <main
        className={`mx-auto w-full px-4 pt-5 pb-24 md:pb-5 ${
          isFeedLikePage ? "max-w-6xl lg:px-8" : "max-w-3xl"
        }`}
      >
        <div className="md:flex md:items-start md:gap-6 lg:gap-8">
          <DesktopSideNav />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </main>

      {/* Global chat notification listener */}
      <ChatNotifications />

      {/* Mobile-only bottom nav */}
      <BottomNav />
    </div>
    </NotificationProvider>
  );
}
