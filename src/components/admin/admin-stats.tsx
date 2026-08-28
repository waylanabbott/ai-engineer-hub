"use client";

import { useMemo } from "react";
import { Clock, RotateCcw, AlertCircle } from "lucide-react";

type Submission = {
  user_id: string;
  status: string;
  submitted_at: string | null;
  reviewed_at: string | null;
  updated_at: string;
};

type Engineer = {
  id: string;
  display_name: string | null;
  email: string;
};

function Sparkline({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * 100},${100 - (v / max) * 80 - 10}`)
    .join(" ");

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-5 w-full mt-2 opacity-40">
      <polyline
        points={points}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function weeklyBuckets(timestamps: (string | null)[]): number[] {
  const now = Date.now();
  const buckets = Array(8).fill(0);
  for (const ts of timestamps) {
    if (!ts) continue;
    const weeksAgo = Math.floor(
      (now - new Date(ts).getTime()) / (7 * 24 * 60 * 60 * 1000)
    );
    const idx = 7 - Math.min(weeksAgo, 7);
    if (idx >= 0) buckets[idx]++;
  }
  return buckets;
}

export function AdminStats({
  submissions,
  engineers,
}: {
  submissions: Submission[];
  engineers: Engineer[];
}) {
  const stats = useMemo(() => {
    const now = Date.now();

    const reviewed = submissions.filter(
      (s) =>
        s.submitted_at &&
        s.reviewed_at &&
        (s.status === "approved" || s.status === "needs_revision")
    );
    const approvalDays = reviewed.map((s) => {
      const sub = new Date(s.submitted_at!).getTime();
      const rev = new Date(s.reviewed_at!).getTime();
      return (rev - sub) / (1000 * 60 * 60 * 24);
    });
    const avgApprovalDays =
      approvalDays.length > 0
        ? Math.round(
            (approvalDays.reduce((a, b) => a + b, 0) / approvalDays.length) * 10
          ) / 10
        : null;

    const revisionCount = submissions.filter(
      (s) => s.status === "needs_revision"
    ).length;
    const totalReviewed = reviewed.length;
    const revisionRate =
      totalReviewed > 0 ? Math.round((revisionCount / totalReviewed) * 100) : 0;

    const staleDays = 7;
    const staleEngineers = engineers.filter((eng) => {
      const engSubs = submissions.filter((s) => s.user_id === eng.id);
      if (engSubs.length === 0) return true;
      const lastActivity = Math.max(
        ...engSubs.map((s) => new Date(s.updated_at).getTime())
      );
      return (now - lastActivity) / (1000 * 60 * 60 * 24) > staleDays;
    });

    const reviewSparkline = weeklyBuckets(reviewed.map((s) => s.reviewed_at));
    const revisionSparkline = weeklyBuckets(
      submissions.filter((s) => s.status === "needs_revision").map((s) => s.updated_at)
    );
    const submissionSparkline = weeklyBuckets(submissions.map((s) => s.submitted_at));

    return {
      avgApprovalDays, revisionRate, revisionCount, totalReviewed,
      staleEngineers, reviewSparkline, revisionSparkline, submissionSparkline,
    };
  }, [submissions, engineers]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <Clock className="h-4 w-4 text-primary" />
          <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            Avg Review Time
          </span>
        </div>
        <p className="text-2xl font-bold tabular-nums">
          {stats.avgApprovalDays !== null ? (
            <>
              {stats.avgApprovalDays}
              <span className="text-sm font-normal text-muted-foreground ml-1">
                days
              </span>
            </>
          ) : (
            <span className="text-sm font-normal text-muted-foreground">
              No data yet
            </span>
          )}
        </p>
        <Sparkline data={stats.reviewSparkline} />
      </div>

      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <RotateCcw className="h-4 w-4 text-status-submitted" />
          <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            Revision Rate
          </span>
        </div>
        <p className="text-2xl font-bold tabular-nums">
          {stats.revisionRate}
          <span className="text-sm font-normal text-muted-foreground ml-0.5">
            %
          </span>
        </p>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          {stats.revisionCount} of {stats.totalReviewed} reviewed
        </p>
        <Sparkline data={stats.revisionSparkline} />
      </div>

      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle
            className={`h-4 w-4 ${stats.staleEngineers.length > 0 ? "text-status-needs-revision" : "text-status-approved"}`}
          />
          <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            Stale (7d+)
          </span>
        </div>
        {stats.staleEngineers.length === 0 ? (
          <p className="text-sm text-status-approved font-medium">
            All active
          </p>
        ) : (
          <div className="space-y-1">
            {stats.staleEngineers.map((eng) => (
              <p key={eng.id} className="text-sm font-medium text-status-needs-revision">
                {eng.display_name ?? eng.email.split("@")[0]}
              </p>
            ))}
          </div>
        )}
        <Sparkline data={stats.submissionSparkline} />
      </div>
    </div>
  );
}
