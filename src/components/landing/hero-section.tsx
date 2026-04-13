import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="space-y-6 text-center lg:text-left">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-sky-700">
        Trusted by students across campuses
      </p>
      <h1 className="font-heading text-4xl leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl xl:text-7xl">
        Food marketplace
        <span className="block bg-gradient-to-r from-sky-700 via-cyan-600 to-blue-600 bg-clip-text text-transparent">
          built for campus life
        </span>
      </h1>
      <p className="mx-auto max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
        Discover homemade meals from fellow students, place pre-orders, and pay
        securely with bKash. Fast, social, and designed for busy class days.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
        <Link href="/sign-up" className="w-full sm:w-auto">
          <Button
            size="lg"
            className="h-12 w-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 px-7 text-base text-white shadow-lg shadow-sky-500/25 transition-all hover:-translate-y-0.5 hover:from-sky-600 hover:to-cyan-600 hover:shadow-xl"
          >
            Start Ordering
          </Button>
        </Link>
        <Link href="/sign-in" className="w-full sm:w-auto">
          <Button
            variant="outline"
            size="lg"
            className="h-12 w-full rounded-full border-slate-200 bg-white/80 px-7 text-base text-slate-700 hover:bg-white"
          >
            Continue Account
          </Button>
        </Link>
      </div>
    </section>
  );
}
