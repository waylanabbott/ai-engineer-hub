"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

type Submission = {
  user_id: string;
  requirement_id: string;
  status: string;
  created_at: string;
  updated_at: string;
};

type Requirement = {
  id: string;
  title: string;
  level: number;
  track: string;
  category: string;
};

type BottleneckItem = {
  requirement: Requirement;
  stuckCount: number;
  avgDaysStuck: number;
  revisionCount: number;
};

const TRACK_DOT: Record<string, string> = {
  learn: "bg-david-red",
  build: "bg-foreground/50",
  deliver: "bg-david-red-light",
  operate: "bg-muted-foreground",
};

export function BottleneckHeatmap({
  submissions,
  requirements,
}: {
  submissions: Submission[];
  requirements: Requirement[];
}) {
  const bottlenecks = useMemo(() => {
    const now = Date.now();
    const reqMap = new Map(requirements.map((r) => [r.id, r]));
    const items: BottleneckItem[] = [];

    const byReq = new Map<string, Submission[]>();
    for (const s of submissions) {
      const arr = byReq.get(s.requirement_id) || [];
      arr.push(s);
      byReq.set(s.requirement_id, arr);
    }

    for (const [reqId, subs] of byReq) {
      const req = reqMap.get(reqId);
      if (!req) continue;

      const stuck = subs.filter(
        (s) => s.status === "in_progress" || s.status === "needs_revision"
      );
      const revisions = subs.filter((s) => s.status === "needs_revision");

      if (stuck.length === 0 && revisions.length === 0) continue;

      const daysStuck = stuck.map((s) => {
        const created = new Date(s.updated_at).getTime();
        return (now - created) / (1000 * 60 * 60 * 24);
      });
      const avgDays =
        daysStuck.length > 0
          ? Math.round(daysStuck.reduce((a, b) => a + b, 0) / daysStuck.length)
          : 0;

      items.push({
        requirement: req,
        stuckCount: stuck.length,
        avgDaysStuck: avgDays,
        revisionCount: revisions.length,
      });
    }

    return items.sort(
      (a, b) =>
        b.stuckCount + b.revisionCount * 2 - (a.stuckCount + a.revisionCount * 2)
    );
  }, [submissions, requirements]);

  if (bottlenecks.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-sm font-semibold">Bottlenecks</h3>
        <p className="text-xs text-muted-foreground mt-1">
          No stuck or revised requirements detected.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-6 space-y-4">
      <div>
        <h3 className="text-sm font-semibold">Bottlenecks</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Requirements where engineers are stuck or getting revisions
        </p>
      </div>

      <div className="space-y-2">
        {bottlenecks.slice(0, 8).map((b) => {
          const severity =
            b.avgDaysStuck > 14 || b.revisionCount > 1
              ? "high"
              : b.avgDaysStuck > 7
                ? "medium"
                : "low";

          return (
            <div
              key={b.requirement.id}
              className={cn(
                "flex items-center gap-3 rounded-lg border p-3 transition-colors",
                severity === "high" && "border-red-200 bg-red-50/50 dark:border-red-900/50 dark:bg-red-950/20",
                severity === "medium" && "border-amber-200 bg-amber-50/50 dark:border-amber-900/50 dark:bg-amber-950/20"
              )}
            >
              {severity === "high" && (
                <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
              )}
              <div
                className={cn(
                  "h-6 w-1 rounded-full shrink-0",
                  TRACK_DOT[b.requirement.track] ?? "bg-gray-400"
                )}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {b.requirement.title}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  L{b.requirement.level} · {b.requirement.category}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0 text-[11px]">
                {b.stuckCount > 0 && (
                  <span className="text-amber-600 dark:text-amber-400 font-medium">
                    {b.stuckCount} stuck
                  </span>
                )}
                {b.revisionCount > 0 && (
                  <span className="text-red-600 dark:text-red-400 font-medium">
                    {b.revisionCount} revised
                  </span>
                )}
                {b.avgDaysStuck > 0 && (
                  <span className="text-muted-foreground tabular-nums">
                    ~{b.avgDaysStuck}d
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
