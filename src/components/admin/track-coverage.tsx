"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

type Submission = {
  user_id: string;
  requirement_id: string;
  status: string;
};

type Requirement = {
  id: string;
  track: string;
};

type Engineer = {
  id: string;
  display_name: string | null;
  email: string;
};

const TRACKS = ["learn", "build", "deliver", "operate"] as const;

const TRACK_COLORS: Record<string, { bar: string; bg: string; text: string }> = {
  learn: { bar: "bg-david-red", bg: "bg-david-red/10", text: "text-david-red" },
  build: { bar: "bg-foreground/50", bg: "bg-foreground/5", text: "text-foreground/70" },
  deliver: { bar: "bg-david-red-light", bg: "bg-david-red-light/10", text: "text-david-red-light" },
  operate: { bar: "bg-muted-foreground", bg: "bg-muted-foreground/10", text: "text-muted-foreground" },
};

export function TrackCoverage({
  submissions,
  requirements,
  engineers,
}: {
  submissions: Submission[];
  requirements: Requirement[];
  engineers: Engineer[];
}) {
  const data = useMemo(() => {
    const reqsByTrack: Record<string, string[]> = {};
    for (const r of requirements) {
      if (!reqsByTrack[r.track]) reqsByTrack[r.track] = [];
      reqsByTrack[r.track].push(r.id);
    }

    return engineers.map((eng) => {
      const engSubs = submissions.filter(
        (s) => s.user_id === eng.id && s.status === "approved"
      );
      const approvedIds = new Set(engSubs.map((s) => s.requirement_id));

      const tracks = TRACKS.map((track) => {
        const trackReqs = reqsByTrack[track] ?? [];
        const completed = trackReqs.filter((id) => approvedIds.has(id)).length;
        const total = trackReqs.length;
        const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
        return { track, completed, total, pct };
      });

      const maxPct = Math.max(...tracks.map((t) => t.pct), 1);
      const minPct = Math.min(...tracks.map((t) => t.pct));
      const imbalance = maxPct - minPct;

      return { engineer: eng, tracks, imbalance };
    });
  }, [submissions, requirements, engineers]);

  if (engineers.length === 0) {
    return null;
  }

  return (
    <div className="glass-card rounded-2xl p-6 space-y-5">
      <div>
        <h3 className="text-sm font-semibold">Track Balance</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Coverage across learn / build / deliver / operate
        </p>
      </div>

      <div className="space-y-4">
        {data.map((d) => (
          <div key={d.engineer.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium">
                {d.engineer.display_name ?? d.engineer.email.split("@")[0]}
              </p>
              {d.imbalance > 30 && (
                <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 rounded px-1.5 py-0.5">
                  Imbalanced
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {d.tracks.map((t) => {
                const colors = TRACK_COLORS[t.track];
                return (
                  <div key={t.track} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] capitalize text-muted-foreground">
                        {t.track}
                      </span>
                      <span className="text-[10px] font-medium tabular-nums">
                        {t.pct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted/50 overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all", colors.bar)}
                        style={{ width: `${t.pct}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-muted-foreground tabular-nums">
                      {t.completed}/{t.total}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
