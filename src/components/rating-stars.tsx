import { useState } from "react";

interface RatingStarsProps {
  value: number; // 0-5
  max?: number;
  size?: "sm" | "md" | "lg" | "xl";
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

export function RatingStars({
  value,
  max = 5,
  size = "md",
  interactive = false,
  onChange,
  className = "",
}: RatingStarsProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const starSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
    xl: "w-8 h-8",
  };

  const handleMouseEnter = (index: number) => {
    if (interactive) setHoverValue(index);
  };

  const handleMouseLeave = () => {
    if (interactive) setHoverValue(null);
  };

  const handleClick = (index: number) => {
    if (interactive && onChange) onChange(index);
  };

  const displayValue = hoverValue !== null ? hoverValue : value;

  return (
    <div
      className={`flex items-center gap-1 ${interactive ? "cursor-pointer" : ""} ${className}`}
      onMouseLeave={handleMouseLeave}
    >
      {Array.from({ length: max }).map((_, i) => {
        const starIndex = i + 1;
        const isFilled = starIndex <= displayValue;
        // Simple half-star logic for non-interactive fractional ratings
        const isHalf = !interactive && !isFilled && starIndex - 0.5 <= displayValue;

        return (
          <div
            key={i}
            className={`relative ${starSizes[size]}`}
            onMouseEnter={() => handleMouseEnter(starIndex)}
            onClick={() => handleClick(starIndex)}
            style={{
              // small transition for the hover effects
              transition: "transform 0.1s ease-in-out",
            }}
          >
            {/* Background (Empty) Star */}
            <svg
              className="absolute inset-0 text-muted-foreground/30"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>

            {/* Foreground (Filled) Star */}
            <svg
              className={`absolute inset-0 text-amber-400 ${
                isFilled || isHalf ? "opacity-100" : "opacity-0"
              }`}
              style={{ clipPath: isHalf ? "inset(0 50% 0 0)" : "none" }}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
