"use client";

const WEEK_LABELS = ["7w", "6w", "5w", "4w", "3w", "2w", "1w", "now"];

export function ActivityChart({
  weeklyData,
  streak,
  totalApproved,
  totalSubmitted,
}: {
  weeklyData: { approved: number; submitted: number }[];
  streak: number;
  totalApproved: number;
  totalSubmitted: number;
}) {
  const max = Math.max(...weeklyData.map((w) => w.approved + w.submitted), 1);

  return (
    <div className="glass-card rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          Your Activity
        </h3>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>
            <span className="font-semibold text-foreground tabular-nums">
              {totalApproved}
            </span>{" "}
            approved
          </span>
          <span>
            <span className="font-semibold text-foreground tabular-nums">
              {totalSubmitted}
            </span>{" "}
            pending
          </span>
          {streak > 0 && (
            <span>
              <span className="font-semibold text-david-red tabular-nums">
                {streak}
              </span>{" "}
              week streak
            </span>
          )}
        </div>
      </div>

      <div className="flex items-end gap-1.5 h-24">
        {weeklyData.map((week, i) => {
          const total = week.approved + week.submitted;
          const height = max > 0 ? (total / max) * 100 : 0;
          const approvedPct = total > 0 ? (week.approved / total) * 100 : 0;
          const isCurrent = i === weeklyData.length - 1;
          return (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div className="w-full flex items-end justify-center" style={{ height: "80px" }}>
                <div
                  className="w-full max-w-[32px] rounded-t-md overflow-hidden transition-all duration-500"
                  style={{ height: `${Math.max(height, 4)}%` }}
                >
                  {total > 0 ? (
                    <div className="flex flex-col h-full">
                      <div
                        className={`${isCurrent ? "bg-status-submitted" : "bg-status-submitted/60"}`}
                        style={{ height: `${100 - approvedPct}%` }}
                      />
                      <div
                        className={`${isCurrent ? "bg-status-approved" : "bg-status-approved/60"}`}
                        style={{ height: `${approvedPct}%` }}
                      />
                    </div>
                  ) : (
                    <div className="h-full bg-muted/40" />
                  )}
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground/60">
                {WEEK_LABELS[i]}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-status-approved" />
          Approved
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-status-submitted" />
          Submitted
        </span>
      </div>
    </div>
  );
}
