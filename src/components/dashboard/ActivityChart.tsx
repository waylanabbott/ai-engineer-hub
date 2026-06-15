"use client";

const WEEK_LABELS = ["7w", "6w", "5w", "4w", "3w", "2w", "1w", "now"];

export function ActivityChart({
  weeklyData,
  streak,
  totalApproved,
  totalSubmitted,
}: {
  weeklyData: number[];
  streak: number;
  totalApproved: number;
  totalSubmitted: number;
}) {
  const max = Math.max(...weeklyData, 1);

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
        {weeklyData.map((count, i) => {
          const height = max > 0 ? (count / max) * 100 : 0;
          return (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div className="w-full flex items-end justify-center" style={{ height: "80px" }}>
                <div
                  className={`w-full max-w-[32px] rounded-t-md transition-all duration-500 ${
                    count > 0
                      ? i === weeklyData.length - 1
                        ? "bg-david-red"
                        : "bg-david-red/60"
                      : "bg-muted/40"
                  }`}
                  style={{ height: `${Math.max(height, 4)}%` }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground/60">
                {WEEK_LABELS[i]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
