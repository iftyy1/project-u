"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, ShoppingBag, BookOpen, CircleDollarSign, Settings, ArrowLeftRight } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const NAV_ITEMS = [
  { href: "/seller/dashboard", label: "Kitchen Dashboard", icon: LayoutDashboard },
  { href: "/seller/orders", label: "Active Orders", icon: ShoppingBag },
  { href: "/seller/listings", label: "Menu Manager", icon: BookOpen },
  { href: "/seller/earnings", label: "Earnings", icon: CircleDollarSign },
  { href: "/profile", label: "Settings", icon: Settings },
];

export function SellerSidebar() {
  const pathname = usePathname();
  const { user, setMode } = useAuth();
  
  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ?? "?";

  return (
    <aside className="w-64 h-screen bg-sidebar shrink-0 flex flex-col border-r shadow-sm">
      {/* Brand */}
      <div className="p-6 pb-8">
        <h2 className="text-2xl font-bold text-foreground">Seller Studio</h2>
        <p className="text-xs text-muted-foreground mt-1">Manage your Campus Kitchen</p>
      </div>

      {/* Nav List */}
      <div className="flex-1 px-4 space-y-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-full text-sm font-medium transition-all ${
                isActive
                  ? "bg-white dark:bg-white/10 shadow-sm text-foreground"
                  : "text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Footer / Profile */}
      <div className="p-4 mt-auto">
        <div className="flex items-center gap-3 mb-4 px-2">
          <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
             <AvatarFallback className="bg-primary text-primary-foreground font-bold">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-bold">{user?.name}</span>
            <span className="text-[10px] uppercase font-bold text-emerald-600">Verified Seller</span>
          </div>
        </div>
        
        <Button 
           onClick={() => setMode("buyer")}
           className="w-full rounded-full bg-emerald-700 hover:bg-emerald-800 text-white shadow-md flex items-center justify-center gap-2"
        >
           <ArrowLeftRight className="w-4 h-4" /> Switch to Buyer Mode
        </Button>
      </div>
    </aside>
  );
}
