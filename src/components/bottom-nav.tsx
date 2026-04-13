"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  House,
  ClipboardList,
  CircleUserRound,
  LayoutDashboard,
  Soup,
  Package,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const BUYER_NAV: NavItem[] = [
  { href: "/feed", label: "Home", icon: House },
  { href: "/orders", label: "Orders", icon: ClipboardList },
  { href: "/profile", label: "Profile", icon: CircleUserRound },
];

const SELLER_NAV: NavItem[] = [
  { href: "/seller/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/seller/listings", label: "Listings", icon: Soup },
  { href: "/seller/orders", label: "Orders", icon: Package },
  { href: "/profile", label: "Profile", icon: CircleUserRound },
];

export function BottomNav() {
  const { mode } = useAuth();
  const pathname = usePathname();
  const navItems = mode === "buyer" ? BUYER_NAV : SELLER_NAV;
  const activeColor = "text-sky-700";

  return (
    <nav className="mobile-only fixed bottom-0 left-0 right-0 z-50 border-t border-sky-100 bg-white/90 backdrop-blur-xl safe-area-bottom">
      <div className="mx-auto grid h-16 w-full max-w-6xl" style={{ gridTemplateColumns: `repeat(${navItems.length}, 1fr)` }}>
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
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors duration-150 ${
                isActive
                  ? activeColor
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className={`h-5 w-5 transition-transform duration-150 ${isActive ? "scale-110" : ""}`} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
