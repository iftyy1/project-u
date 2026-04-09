"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

export type AppMode = "buyer" | "seller";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  universityName: string;
  universityDomain: string;
  bkashNumber: string | null;
  createdAt: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mode, setMode] = useState<AppMode>("buyer");
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Persist mode in localStorage
  useEffect(() => {
    const savedMode = localStorage.getItem("campus-eats-mode") as AppMode;
    if (savedMode === "buyer" || savedMode === "seller") {
      setMode(savedMode);
    }
  }, []);

  const handleSetMode = useCallback((newMode: AppMode) => {
    setMode(newMode);
    localStorage.setItem("campus-eats-mode", newMode);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch("/api/auth/signout", { method: "POST" });
      setUser(null);
      router.push("/sign-in");
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        mode,
        setMode: handleSetMode,
        signOut,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
