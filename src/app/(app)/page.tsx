import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { LevelProgressCard } from "@/components/dashboard/LevelProgressCard";
import { TrackProgressCard } from "@/components/dashboard/TrackProgressCard";
import { UpNextList } from "@/components/dashboard/UpNextList";
import { GitHubBanner } from "@/components/dashboard/GitHubBanner";
import { LEVEL_TITLES } from "@/lib/utils/constants";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: githubConnection } = user
    ? await supabase
        .from("github_connections")
        .select("id")
        .eq("user_id", user.id)
        .single()
    : { data: null };

  const [reqResult, subResult] = await Promise.all([
    supabase
      .from("requirements")
      .select("id, level, track, title, display_order"),
    user
      ? supabase
          .from("submissions")
          .select("requirement_id, status")
          .eq("user_id", user.id)
          .eq("is_current", true)
      : Promise.resolve({
          data: [] as { requirement_id: string; status: string }[],
        }),
  ]);

  const requirements: {
    id: string;
    level: number;
    track: string;
    title: string;
    display_order: number;
  }[] = reqResult.data ?? [];
  const submissions: { requirement_id: string; status: string }[] =
    subResult.data ?? [];
  const statusMap = new Map(
    submissions.map((s) => [s.requirement_id, s.status])
  );

  const totalDone = requirements.filter(
    (r) => statusMap.get(r.id) === "approved"
  ).length;
  const totalReqs = requirements.length;
  const overallPct =
    totalReqs > 0 ? Math.round((totalDone / totalReqs) * 100) : 0;

  const highestCompleteLevel = [3, 2, 1].find((level) => {
    const reqs = requirements.filter((r) => r.level === level);
    return (
      reqs.length > 0 &&
      reqs.every((r) => statusMap.get(r.id) === "approved")
    );
  });
  const currentTitle = highestCompleteLevel
    ? LEVEL_TITLES[highestCompleteLevel]?.full
    : null;
  const nextLevel = (highestCompleteLevel ?? 0) + 1;
  const nextTitle = LEVEL_TITLES[nextLevel]?.full;

  const levelStats = ([1, 2, 3] as const).map((level) => {
    const reqs = requirements.filter((r) => r.level === level);
    const completed = reqs.filter(
      (r) => statusMap.get(r.id) === "approved"
    ).length;
    return { level, completed, total: reqs.length };
  });

  const trackStats = (
    ["learn", "build", "deliver", "operate"] as const
  ).map((track) => {
    const reqs = requirements.filter((r) => r.track === track);
    const completed = reqs.filter(
      (r) => statusMap.get(r.id) === "approved"
    ).length;
    return { track, completed, total: reqs.length };
  });

  const upNext = requirements
    .map((r) => ({ ...r, status: statusMap.get(r.id) ?? "todo" }))
    .filter((r) => r.status === "in_progress" || r.status === "todo")
    .sort((a, b) => {
      if (a.status === "in_progress" && b.status !== "in_progress") return -1;
      if (b.status === "in_progress" && a.status !== "in_progress") return 1;
      if (a.level !== b.level) return a.level - b.level;
      return a.display_order - b.display_order;
    })
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {!githubConnection && <GitHubBanner />}

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-end justify-between mb-4">
          <div>
            <p className="text-sm text-muted-foreground">Overall Progress</p>
            <p className="text-3xl font-bold tracking-tight tabular-nums font-heading">
              {overallPct}%
            </p>
            {currentTitle ? (
              <p className="text-sm text-muted-foreground mt-1">
                Current title:{" "}
                <span className="font-medium text-foreground">
                  {currentTitle}
                </span>
              </p>
            ) : nextTitle ? (
              <p className="text-sm text-muted-foreground mt-1">
                Working toward{" "}
                <span className="font-medium text-foreground">
                  {nextTitle}
                </span>
              </p>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {totalDone} / {totalReqs} requirements
          </p>
        </div>
        <div className="h-2.5 w-full rounded-full bg-muted/50 overflow-hidden">
          <div
            className="h-full rounded-full bg-david-red transition-all duration-700"
            style={{ width: `${overallPct}%` }}
          />
        </div>
      </div>

      <section>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
          Title Progress
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {levelStats.map((s) => (
            <LevelProgressCard
              key={s.level}
              level={s.level}
              completed={s.completed}
              total={s.total}
            />
          ))}
          <LevelProgressCard level={4} completed={0} total={0} comingSoon />
        </div>
      </section>

      <section>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
          Track Breakdown
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {trackStats.map((s) => (
            <TrackProgressCard
              key={s.track}
              track={s.track}
              completed={s.completed}
              total={s.total}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
          Up Next
        </h2>
        <UpNextList items={upNext} />
      </section>
    </div>
  );
}
