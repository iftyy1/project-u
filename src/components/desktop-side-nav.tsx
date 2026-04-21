"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useNotifications } from "@/lib/notification-context";
import { ModeToggle } from "@/components/mode-toggle";
import {
  House,
  ClipboardList,
  CircleUserRound,
  LayoutDashboard,
  Soup,
  Package,
  LogOut,
  Bell,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const BUYER_NAV: NavItem[] = [
  { href: "/feed", label: "Home", icon: House },
  { href: "/orders", label: "Orders", icon: ClipboardList },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile", icon: CircleUserRound },
];

const SELLER_NAV: NavItem[] = [
  { href: "/feed", label: "Feed", icon: House },
  { href: "/seller/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/seller/listings", label: "Listings", icon: Soup },
  { href: "/seller/orders", label: "Orders", icon: Package },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile", icon: CircleUserRound },
];

export function DesktopSideNav() {
  const { user, mode, signOut } = useAuth();
  const { unreadCount } = useNotifications();
  const pathname = usePathname();
  const router = useRouter();
  const navItems = mode === "buyer" ? BUYER_NAV : SELLER_NAV;

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ?? "?";

  const handleSignOut = async () => {
    await signOut();
    router.push("/sign-in");
  };

  return (
    <aside className="desktop-only-flex w-60 shrink-0 flex-col h-[calc(100vh-2.5rem)]">
      <div className="sticky top-5 flex flex-col gap-4">
        {/* Logo */}
        <Link href="/feed" className="flex items-center gap-2 px-3">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
          <span className="font-heading text-xl tracking-wide text-slate-900">
            CampusEats
          </span>
        </Link>

        {/* Mode Toggle */}
        <div className="px-3">
          <ModeToggle />
        </div>

        {/* Navigation */}
        <nav className="rounded-2xl border border-sky-200 bg-white/95 p-3 shadow-md backdrop-blur">
          <p className="mb-2 px-2 text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
            {mode === "buyer" ? "Buyer" : "Seller"}
          </p>
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/feed" &&
                  item.href !== "/profile" &&
                  pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-sky-500 text-white"
                      : "text-slate-600 hover:bg-sky-50 hover:text-sky-700"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="font-medium flex-1">{item.label}</span>
                  {item.href === "/notifications" && unreadCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1.5 text-[10px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* User section */}
        <div className="rounded-2xl border border-sky-200 bg-white/95 p-3 shadow-md backdrop-blur">
          <div className="flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-sky-200 bg-gradient-to-br from-sky-100 to-cyan-100 text-xs font-semibold text-sky-700">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">
                {user?.name}
              </p>
              <p className="truncate text-xs text-slate-500">
                {user?.universityName}
              </p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="mt-3 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
