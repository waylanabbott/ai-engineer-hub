import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { LEVEL_TITLES } from "@/lib/utils/constants";
import { ReportActions } from "./report-actions";

export const metadata: Metadata = { title: "Progress Report" };

export default async function ReportPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, email, role")
    .eq("id", user.id)
    .single();

  const [{ data: requirements }, { data: submissions }] = await Promise.all([
    supabase
      .from("requirements")
      .select("id, level, track, category, title")
      .order("level")
      .order("display_order"),
    supabase
      .from("submissions")
      .select("requirement_id, status, submitted_at, reviewed_at")
      .eq("user_id", user.id)
      .eq("is_current", true),
  ]);

  const reqs = requirements ?? [];
  const subs = submissions ?? [];
  const statusMap = new Map(subs.map((s) => [s.requirement_id, s]));

  const levels = [1, 2, 3] as const;
  const tracks = ["learn", "build", "deliver", "operate"] as const;

  const levelStats = levels.map((level) => {
    const lr = reqs.filter((r) => r.level === level);
    const approved = lr.filter(
      (r) => statusMap.get(r.id)?.status === "approved"
    ).length;
    return {
      level,
      title: LEVEL_TITLES[level]?.full ?? `Level ${level}`,
      approved,
      total: lr.length,
      pct: lr.length > 0 ? Math.round((approved / lr.length) * 100) : 0,
    };
  });

  const trackStats = tracks.map((track) => {
    const tr = reqs.filter((r) => r.track === track);
    const approved = tr.filter(
      (r) => statusMap.get(r.id)?.status === "approved"
    ).length;
    return {
      track,
      approved,
      total: tr.length,
      pct: tr.length > 0 ? Math.round((approved / tr.length) * 100) : 0,
    };
  });

  const totalApproved = reqs.filter(
    (r) => statusMap.get(r.id)?.status === "approved"
  ).length;
  const overallPct =
    reqs.length > 0 ? Math.round((totalApproved / reqs.length) * 100) : 0;

  const highestComplete = levels
    .slice()
    .reverse()
    .find((level) => {
      const lr = reqs.filter((r) => r.level === level);
      return (
        lr.length > 0 &&
        lr.every((r) => statusMap.get(r.id)?.status === "approved")
      );
    });

  const recentApprovals = subs
    .filter((s) => s.status === "approved" && s.reviewed_at)
    .sort(
      (a, b) =>
        new Date(b.reviewed_at!).getTime() -
        new Date(a.reviewed_at!).getTime()
    )
    .slice(0, 10)
    .map((s) => {
      const req = reqs.find((r) => r.id === s.requirement_id);
      return {
        title: req?.title ?? s.requirement_id,
        level: req?.level ?? 0,
        track: req?.track ?? "",
        date: s.reviewed_at!,
      };
    });

  const generatedAt = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight font-heading">
            Progress Report
          </h1>
          <p className="text-sm text-muted-foreground">
            {profile?.display_name ?? profile?.email} — {generatedAt}
          </p>
        </div>
        <ReportActions />
      </div>

      <div className="glass-card rounded-2xl p-6" id="report-content">
        <div className="space-y-6">
          <div className="text-center border-b border-border pb-4">
            <h2 className="text-lg font-bold font-heading">
              AI Engineer Progress Report
            </h2>
            <p className="text-sm text-muted-foreground">
              {profile?.display_name ?? profile?.email}
            </p>
            <p className="text-xs text-muted-foreground/60">{generatedAt}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold tabular-nums">{overallPct}%</p>
              <p className="text-xs text-muted-foreground">Overall</p>
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums">
                {totalApproved}/{reqs.length}
              </p>
              <p className="text-xs text-muted-foreground">Requirements</p>
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums">
                {highestComplete
                  ? LEVEL_TITLES[highestComplete]?.short ?? `L${highestComplete}`
                  : "—"}
              </p>
              <p className="text-xs text-muted-foreground">Current Title</p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
              By Level
            </h3>
            <div className="space-y-2">
              {levelStats.map((s) => (
                <div key={s.level} className="flex items-center gap-3">
                  <span className="text-xs font-medium w-28 shrink-0">
                    {s.title}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-muted/50 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-david-red transition-all"
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums w-16 text-right">
                    {s.approved}/{s.total}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
              By Track
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {trackStats.map((s) => (
                <div key={s.track} className="rounded-lg bg-muted/30 p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium capitalize">
                      {s.track}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {s.pct}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted/50 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-david-red"
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {recentApprovals.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                Recent Completions
              </h3>
              <div className="space-y-1.5">
                {recentApprovals.map((a, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="text-muted-foreground">{a.title}</span>
                    <span className="text-muted-foreground/60 tabular-nums">
                      {new Date(a.date).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
