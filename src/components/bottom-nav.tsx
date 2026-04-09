"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

const BUYER_NAV: NavItem[] = [
  { href: "/feed", label: "Home", icon: "🏠" },
  { href: "/orders", label: "Orders", icon: "📋" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

const SELLER_NAV: NavItem[] = [
  { href: "/seller/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/seller/listings", label: "Listings", icon: "🍽️" },
  { href: "/seller/orders", label: "Orders", icon: "📦" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

export function BottomNav() {
  const { mode } = useAuth();
  const pathname = usePathname();
  const navItems = mode === "buyer" ? BUYER_NAV : SELLER_NAV;
  const activeColor =
    mode === "buyer"
      ? "text-orange-600 dark:text-orange-400"
      : "text-emerald-600 dark:text-emerald-400";

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl safe-area-bottom">
      <div className="max-w-2xl mx-auto grid h-16" style={{ gridTemplateColumns: `repeat(${navItems.length}, 1fr)` }}>
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/feed" &&
              item.href !== "/profile" &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors duration-150 ${
                isActive
                  ? activeColor
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className={`text-lg transition-transform duration-150 ${isActive ? "scale-110" : ""}`}>
                {item.icon}
              </span>
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
