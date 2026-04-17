"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Hero3D } from "@/components/hero-3d";
import { LandingHeader } from "@/components/landing/landing-header";
import { HeroSection } from "@/components/landing/hero-section";
import { MetricsSection } from "@/components/landing/metrics-section";
import { LiveFeedSection } from "@/components/landing/live-feed-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { LandingFooter } from "@/components/landing/landing-footer";

export default function LandingPageClient() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && user) {
      router.push("/feed");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-white to-cyan-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_#e0f2fe_0%,_#ffffff_42%,_#eefaff_100%)]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Hero3D />
        <svg
          className="absolute left-[4%] top-[8%] h-16 w-16 text-sky-200/70 sm:h-20 sm:w-20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="12" r="3.5" />
        </svg>
        <svg
          className="absolute left-[18%] top-[30%] h-14 w-14 -rotate-12 text-cyan-200/70 sm:h-16 sm:w-16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M4 10h16" />
          <path d="M5 10a7 7 0 0014 0" />
          <path d="M12 10v9" />
        </svg>
        <svg
          className="absolute right-[8%] top-[12%] h-16 w-16 rotate-6 text-sky-200/70 sm:h-20 sm:w-20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M4 11h16" />
          <path d="M6 11a6 6 0 0012 0" />
          <path d="M9 8l1.5-2" />
          <path d="M12 8l1.5-2" />
          <path d="M15 8l1.5-2" />
        </svg>
        <svg
          className="absolute bottom-[20%] left-[10%] h-14 w-14 text-cyan-200/70 sm:h-16 sm:w-16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M7 5v7a5 5 0 0010 0V5" />
          <path d="M6 5h12" />
          <path d="M17 9h2a2 2 0 010 4h-2" />
        </svg>
        <svg
          className="absolute bottom-[26%] right-[16%] h-16 w-16 -rotate-6 text-sky-200/70 sm:h-20 sm:w-20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M4 12h16" />
          <path d="M5 12a7 7 0 0014 0" />
          <path d="M8 17h8" />
        </svg>
        <svg
          className="absolute bottom-[6%] right-[4%] h-14 w-14 rotate-12 text-cyan-200/70 sm:h-16 sm:w-16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M8 4v16" />
          <path d="M12 4v16" />
          <path d="M16 4v4a2 2 0 11-4 0V4" />
        </svg>
      </div>

      <LandingHeader />

      <main className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 gap-12 px-4 pb-16 pt-8 sm:px-6 sm:pb-20 lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-10 lg:pt-12">
        <div className="space-y-8">
          <HeroSection />
          <MetricsSection />
        </div>
        <LiveFeedSection />
      </main>

      <FeaturesSection />
      <LandingFooter />
    </div>
  );
}
