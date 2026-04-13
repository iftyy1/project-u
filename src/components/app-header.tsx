"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { ModeToggle } from "@/components/mode-toggle";
import { CircleUserRound, ClipboardList, LogOut, House, LayoutDashboard, Soup, Package } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppHeader() {
  const { user, signOut, mode } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ?? "?";

  return (
    <header className="sticky top-0 z-50 border-b border-sky-100 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 lg:px-8">
        {/* Logo */}
        <Link href="/feed" className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
          <span className="font-heading text-xl tracking-wide text-slate-900">
            CampusEats
          </span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-sky-100 bg-white/80 p-1 md:flex lg:hidden">
          {(
            mode === "buyer"
              ? [
                  { href: "/feed", label: "Feed", icon: House },
                  { href: "/orders", label: "Orders", icon: ClipboardList },
                ]
              : [
                  { href: "/feed", label: "Feed", icon: House },
                  { href: "/seller/dashboard", label: "Dashboard", icon: LayoutDashboard },
                  { href: "/seller/listings", label: "Listings", icon: Soup },
                  { href: "/seller/orders", label: "Orders", icon: Package },
                ]
          ).map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors ${
                  isActive
                    ? "bg-sky-500 text-white"
                    : "text-slate-600 hover:bg-sky-50 hover:text-sky-700"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side: Mode Toggle + Avatar */}
        <div className="flex items-center gap-3">
          <ModeToggle />
          <Link
            href="/profile"
            className="hidden rounded-full border border-sky-200 bg-white p-1.5 text-slate-600 transition-colors hover:border-sky-400 hover:text-sky-700 md:inline-flex"
            aria-label="Go to profile"
          >
            <CircleUserRound className="h-4 w-4" />
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none rounded-full">
              <div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-sky-200 bg-gradient-to-br from-sky-100 to-cyan-100 text-xs font-semibold text-sky-700 transition-colors hover:border-sky-400">
                {initials}
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/profile")}>
                <CircleUserRound className="mr-2 h-4 w-4 text-slate-500" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/orders")}>
                <ClipboardList className="mr-2 h-4 w-4 text-slate-500" />
                My Orders
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={signOut}
                className="text-red-600 dark:text-red-400 focus:text-red-600"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
