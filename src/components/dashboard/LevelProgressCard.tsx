"use client";

import Link from "next/link";
import { LEVEL_TITLES } from "@/lib/utils/constants";
import { Lock } from "lucide-react";

const levelGradients: Record<number, { from: string; to: string }> = {
  1: { from: "oklch(0.76 0.05 70)", to: "oklch(0.68 0.04 70)" },
  2: { from: "oklch(0.82 0.02 260)", to: "oklch(0.74 0.02 260)" },
  3: { from: "oklch(0.60 0.22 25)", to: "oklch(0.52 0.18 25)" },
};

export function LevelProgressCard({
  level,
  completed,
  total,
  comingSoon,
}: {
  level: number;
  completed: number;
  total: number;
  comingSoon?: boolean;
}) {
  const pct = total > 0 ? (completed / total) * 100 : 0;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const title = LEVEL_TITLES[level];
  const gradientId = `ring-gradient-${level}`;
  const gradient = levelGradients[level];

  if (comingSoon) {
    return (
      <div className="glass-card flex flex-col items-center gap-3 rounded-2xl p-6 opacity-50 border-dashed">
        <div className="relative h-24 w-24 flex items-center justify-center">
          <Lock className="h-7 w-7 text-muted-foreground/30" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold">
            {title?.full ?? `Level ${level}`}
          </p>
          <p className="text-xs text-muted-foreground">Coming soon</p>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={`/curriculum?level=${level}`}
      className="glass-card group flex flex-col items-center gap-3 rounded-2xl p-6 transition-all hover:shadow-lg hover:shadow-black/5 hover:-translate-y-0.5"
    >
      <div className="relative h-24 w-24">
        {level === 3 && (
          <div className="absolute inset-[-20%] rounded-full bg-david-red/8 blur-xl" />
        )}
        <svg className="relative h-full w-full -rotate-90" viewBox="0 0 100 100">
          <defs>
            {gradient && (
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={gradient.from} />
                <stop offset="100%" stopColor={gradient.to} />
              </linearGradient>
            )}
          </defs>
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-muted/20"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            stroke={gradient ? `url(#${gradientId})` : "currentColor"}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold tabular-nums font-heading">
            {Math.round(pct)}%
          </span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold">
          {title?.full ?? `Level ${level}`}
        </p>
        <p className="text-xs text-muted-foreground tabular-nums">
          {completed} / {total}
        </p>
      </div>
    </Link>
  );
}
