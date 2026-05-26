import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LEVEL_TITLES } from "@/lib/utils/constants";
import { ArrowRight, Users, CheckCircle2, Clock, Send } from "lucide-react";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/");

  const { data: engineers } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "engineer")
    .order("created_at");

  const { data: allRequirements } = await supabase
    .from("requirements")
    .select("id, level");

  const { data: allSubmissions } = await supabase
    .from("submissions")
    .select("user_id, requirement_id, status, submitted_at")
    .eq("is_current", true);

  const requirements = allRequirements ?? [];
  const submissions = allSubmissions ?? [];
  const totalReqs = requirements.length;

  const pendingReviewCount = submissions.filter(
    (s) => s.status === "submitted"
  ).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Team Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review and approve engineer progress
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-1">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              Engineers
            </span>
          </div>
          <p className="text-2xl font-bold">{(engineers ?? []).length}</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-1">
            <Send className="h-4 w-4 text-amber-500" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              Pending Review
            </span>
          </div>
          <p className="text-2xl font-bold text-amber-600">
            {pendingReviewCount}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-1">
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              Total Requirements
            </span>
          </div>
          <p className="text-2xl font-bold">{totalReqs}</p>
        </div>
      </div>

      <div>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
          Engineers
        </h2>
        <div className="space-y-3">
          {(engineers ?? []).map((eng) => {
            const engSubs = submissions.filter((s) => s.user_id === eng.id);
            const approved = engSubs.filter(
              (s) => s.status === "approved"
            ).length;
            const pending = engSubs.filter(
              (s) => s.status === "submitted"
            ).length;
            const inProgress = engSubs.filter(
              (s) => s.status === "in_progress"
            ).length;
            const pct =
              totalReqs > 0 ? Math.round((approved / totalReqs) * 100) : 0;

            const highestCompleteLevel = [3, 2, 1].find((level) => {
              const levelReqs = requirements.filter((r) => r.level === level);
              return (
                levelReqs.length > 0 &&
                levelReqs.every((r) =>
                  engSubs.some(
                    (s) =>
                      s.requirement_id === r.id && s.status === "approved"
                  )
                )
              );
            });
            const currentTitle = highestCompleteLevel
              ? LEVEL_TITLES[highestCompleteLevel]?.short
              : null;
            const nextLevel = (highestCompleteLevel ?? 0) + 1;
            const nextTitle = LEVEL_TITLES[nextLevel]?.short;

            return (
              <Link
                key={eng.id}
                href={`/admin/${eng.id}`}
                className="glass-card group flex items-center gap-4 rounded-2xl p-5 transition-all hover:shadow-lg hover:shadow-black/5 hover:-translate-y-px"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white text-sm font-bold shrink-0">
                  {(eng.display_name ?? eng.email)?.[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {eng.display_name ?? eng.email}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {currentTitle ? (
                      <>
                        {currentTitle} &middot; Working on{" "}
                        {nextTitle ?? "next level"}
                      </>
                    ) : (
                      <>Working toward {nextTitle ?? "AI Intern I"}</>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  {pending > 0 && (
                    <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 dark:bg-amber-950/50">
                      <Send className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                      <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                        {pending} to review
                      </span>
                    </div>
                  )}
                  {inProgress > 0 && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {inProgress} active
                    </div>
                  )}
                  <div className="text-right">
                    <p className="text-sm font-bold tabular-nums">{pct}%</p>
                    <p className="text-[10px] text-muted-foreground">
                      {approved}/{totalReqs}
                    </p>
                  </div>
                  <div className="w-24 h-2 rounded-full bg-muted/50 overflow-hidden hidden sm:block">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors" />
                </div>
              </Link>
            );
          })}
          {(engineers ?? []).length === 0 && (
            <div className="glass-card rounded-2xl border-dashed p-12 text-center">
              <p className="text-sm text-muted-foreground">
                No engineers have signed up yet.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
