import Link from "next/link";
import { Button } from "@/components/ui/button";

export function LandingHeader() {
  return (
    <header className="relative z-10 px-4 py-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
          <span className="font-heading text-xl tracking-wide text-slate-900 sm:text-2xl">
            CampusEats
          </span>
        </div>
        <Link href="/sign-in">
          <Button
            variant="ghost"
            size="sm"
            className="rounded-full px-5 text-sm text-slate-700 hover:bg-white/80"
          >
            Sign In
          </Button>
        </Link>
      </div>
    </header>
  );
}
