"use client";

import { useAuth, type AppMode } from "@/lib/auth-context";

export function ModeToggle() {
  const { mode, setMode } = useAuth();

  return (
    <div className="flex items-center bg-muted rounded-full p-0.5">
      <ModeButton
        label="Buy"
        targetMode="buyer"
        currentMode={mode}
        activeClass="bg-orange-500 text-white shadow-sm"
        onClick={() => setMode("buyer")}
      />
      <ModeButton
        label="Sell"
        targetMode="seller"
        currentMode={mode}
        activeClass="bg-emerald-500 text-white shadow-sm"
        onClick={() => setMode("seller")}
      />
    </div>
  );
}

function ModeButton({
  label,
  targetMode,
  currentMode,
  activeClass,
  onClick,
}: {
  label: string;
  targetMode: AppMode;
  currentMode: AppMode;
  activeClass: string;
  onClick: () => void;
}) {
  const isActive = currentMode === targetMode;
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
        isActive ? activeClass : "text-muted-foreground hover:text-foreground"
      }`}
      aria-pressed={isActive}
    >
      {label}
    </button>
  );
}
