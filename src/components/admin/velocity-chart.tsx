"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

type Submission = {
  user_id: string;
  status: string;
  submitted_at: string | null;
  reviewed_at: string | null;
  created_at: string;
};

type Engineer = {
  id: string;
  display_name: string | null;
  email: string;
};

function getWeekLabel(date: Date): string {
  const start = new Date(date);
  start.setDate(start.getDate() - start.getDay());
  const month = start.toLocaleString("en", { month: "short" });
  return `${month} ${start.getDate()}`;
}

function getWeekKey(date: Date): string {
  const start = new Date(date);
  start.setDate(start.getDate() - start.getDay());
  return start.toISOString().split("T")[0];
}

export function VelocityChart({
  submissions,
  engineers,
}: {
  submissions: Submission[];
  engineers: Engineer[];
}) {
  const { weeks, maxCount, engineerColors } = useMemo(() => {
    const now = new Date();
    const weekCount = 8;
    const weekMap: Record<string, Record<string, number>> = {};
    const weekLabels: { key: string; label: string }[] = [];

    for (let i = weekCount - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i * 7);
      const key = getWeekKey(d);
      const label = getWeekLabel(d);
      if (!weekMap[key]) {
        weekMap[key] = {};
        weekLabels.push({ key, label });
      }
    }

    const completed = submissions.filter(
      (s) =>
        (s.status === "approved" || s.status === "submitted") && s.submitted_at
    );

    for (const sub of completed) {
      const date = new Date(sub.submitted_at!);
      const key = getWeekKey(date);
      if (weekMap[key]) {
        weekMap[key][sub.user_id] = (weekMap[key][sub.user_id] || 0) + 1;
      }
    }

    let max = 0;
    for (const week of weekLabels) {
      const total = Object.values(weekMap[week.key]).reduce(
        (a, b) => a + b,
        0
      );
      if (total > max) max = total;
    }

    const colors = [
      "bg-david-red",
      "bg-foreground/50",
      "bg-david-red-light",
      "bg-muted-foreground",
      "bg-foreground/30",
    ];
    const engColors: Record<string, string> = {};
    engineers.forEach((e, i) => {
      engColors[e.id] = colors[i % colors.length];
    });

    return {
      weeks: weekLabels.map((w) => ({
        ...w,
        counts: weekMap[w.key],
      })),
      maxCount: Math.max(max, 1),
      engineerColors: engColors,
    };
  }, [submissions, engineers]);

  return (
    <div className="glass-card rounded-2xl p-6 space-y-4">
      <div>
        <h3 className="text-sm font-semibold">Submission Velocity</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Submissions per week (last 8 weeks)
        </p>
      </div>

      {/* Bar chart */}
      <div className="flex items-end gap-2 h-32">
        {weeks.map((week) => {
          const total = Object.values(week.counts).reduce(
            (a, b) => a + b,
            0
          );
          const heightPct = (total / maxCount) * 100;

          return (
            <div
              key={week.key}
              className="flex-1 flex flex-col items-center gap-1"
            >
              <span className="text-[10px] font-medium tabular-nums text-muted-foreground">
                {total || ""}
              </span>
              <div className="w-full relative" style={{ height: "100px" }}>
                <div
                  className="absolute bottom-0 w-full rounded-t-md overflow-hidden flex flex-col-reverse transition-all"
                  style={{ height: `${heightPct}%` }}
                >
                  {engineers.map((eng) => {
                    const count = week.counts[eng.id] || 0;
                    if (count === 0) return null;
                    const segPct = total > 0 ? (count / total) * 100 : 0;
                    return (
                      <div
                        key={eng.id}
                        className={cn(engineerColors[eng.id])}
                        style={{ height: `${segPct}%`, minHeight: count > 0 ? "2px" : 0 }}
                      />
                    );
                  })}
                </div>
              </div>
              <span className="text-[9px] text-muted-foreground">
                {week.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {engineers.map((eng) => (
          <div key={eng.id} className="flex items-center gap-1.5">
            <div
              className={cn("h-2 w-2 rounded-full", engineerColors[eng.id])}
            />
            <span className="text-[11px] text-muted-foreground">
              {eng.display_name ?? eng.email.split("@")[0]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
