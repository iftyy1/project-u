"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UniversitySelect } from "@/components/university-select";
import { getUniversityByName } from "@/lib/universities";
import { useAuth } from "@/lib/auth-context";
import { UserPlus } from "lucide-react";

export default function SignUpPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    universityName: "",
  });

  const selectedUniversity = getUniversityByName(formData.universityName);

  function updateField(field: string, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");
    setFieldErrors((prev) => ({ ...prev, [field]: [] }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setFieldErrors({});

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.details) {
          setFieldErrors(data.details);
        } else {
          setError(data.error || "Sign up failed");
        }
        return;
      }

      await refreshUser();
      router.push("/feed");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-white to-cyan-50 px-4 py-12">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-sky-200/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-cyan-200/30 blur-3xl" />
      </div>

      <Card className="relative z-10 w-full max-w-md border-sky-100/80 bg-white/90 shadow-xl backdrop-blur-xl">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25">
            <UserPlus className="h-5 w-5" />
          </div>
          <CardTitle className="font-heading text-3xl tracking-tight text-slate-900">
            Join CampusEats
          </CardTitle>
          <CardDescription>
            Create your account to buy & sell food on campus
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {/* Global error */}
            {error && (
              <div className="animate-in fade-in slide-in-from-top-1 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                placeholder="Your full name"
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                disabled={isLoading}
                autoComplete="name"
              />
              {fieldErrors.name?.map((err) => (
                <p key={err} className="text-xs text-red-500">{err}</p>
              ))}
            </div>

            {/* University */}
            <UniversitySelect
              value={formData.universityName}
              onChange={(value) => updateField("universityName", value)}
              disabled={isLoading}
            />
            {fieldErrors.universityName?.map((err) => (
              <p key={err} className="text-xs text-red-500">{err}</p>
            ))}

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder={
                  selectedUniversity
                    ? `you@${selectedUniversity.domain}`
                    : "your.email@university.edu"
                }
                value={formData.email}
                onChange={(e) => updateField("email", e.target.value)}
                disabled={isLoading}
                autoComplete="email"
              />
              {selectedUniversity && (
                <p className="text-xs text-muted-foreground">
                  Must end with{" "}
                  <span className="font-medium text-sky-700">
                    @{selectedUniversity.domain}
                  </span>
                </p>
              )}
              {fieldErrors.email?.map((err) => (
                <p key={err} className="text-xs text-red-500">{err}</p>
              ))}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Min. 8 characters"
                value={formData.password}
                onChange={(e) => updateField("password", e.target.value)}
                disabled={isLoading}
                autoComplete="new-password"
              />
              {fieldErrors.password?.map((err) => (
                <p key={err} className="text-xs text-red-500">{err}</p>
              ))}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={(e) => updateField("confirmPassword", e.target.value)}
                disabled={isLoading}
                autoComplete="new-password"
              />
              {fieldErrors.confirmPassword?.map((err) => (
                <p key={err} className="text-xs text-red-500">{err}</p>
              ))}
            </div>
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/25 transition-all duration-200 hover:from-sky-600 hover:to-cyan-600"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Creating account...
                </span>
              ) : (
                "Create Account"
              )}
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="font-medium text-sky-700 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
