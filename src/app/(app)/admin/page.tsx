import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Users, CheckCircle2, Send } from "lucide-react";
import { EngineerCard } from "./engineer-card";
import { ProjectGrader } from "@/components/admin/project-grader";
import { VelocityChart } from "@/components/admin/velocity-chart";
import { BottleneckHeatmap } from "@/components/admin/bottleneck-heatmap";
import { TrackCoverage } from "@/components/admin/track-coverage";
import { AdminStats } from "@/components/admin/admin-stats";

export const metadata: Metadata = { title: "Team Overview" };

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", user.id)
    .single();

  const hasAdmin =
    profile?.role === "admin" || profile?.email?.endsWith("@getdavid.ai");
  if (!hasAdmin) redirect("/");

  const [engResult, reqResult, subResult, projResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .neq("role", "admin")
      .order("created_at"),
    supabase
      .from("requirements")
      .select("id, level, track, category, title"),
    supabase
      .from("submissions")
      .select(
        "user_id, requirement_id, status, submitted_at, reviewed_at, created_at, updated_at"
      )
      .eq("is_current", true),
    supabase.from("projects").select("*"),
  ]);

  const engineers = engResult.data ?? [];
  const requirements = reqResult.data ?? [];
  const submissions = subResult.data ?? [];
  const projects = projResult.data ?? [];
  const totalReqs = requirements.length;

  const pendingReviewCount = submissions.filter(
    (s) => s.status === "submitted"
  ).length;

  const engineerList = engineers.map((e) => ({
    id: e.id,
    display_name: e.display_name,
    email: e.email,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Team Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review and approve engineer progress
        </p>
      </div>

      {/* Top-level stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-1">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              Engineers
            </span>
          </div>
          <p className="text-2xl font-bold">{engineers.length}</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-1">
            <Send className="h-4 w-4 text-status-submitted" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              Pending Review
            </span>
          </div>
          <p className="text-2xl font-bold text-status-submitted">
            {pendingReviewCount}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-1">
            <CheckCircle2 className="h-4 w-4 text-status-approved" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              Total Requirements
            </span>
          </div>
          <p className="text-2xl font-bold">{totalReqs}</p>
        </div>
      </div>

      {/* Review metrics */}
      <AdminStats submissions={submissions} engineers={engineerList} />

      {/* Analytics grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <VelocityChart submissions={submissions} engineers={engineerList} />
        <ProjectGrader projects={projects} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <BottleneckHeatmap submissions={submissions} requirements={requirements} />
        <TrackCoverage
          submissions={submissions}
          requirements={requirements}
          engineers={engineerList}
        />
      </div>

      {/* Engineers list */}
      <div>
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
          Engineers
        </h2>
        <div className="space-y-3">
          {engineers.map((eng) => {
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

            return (
              <EngineerCard
                key={eng.id}
                engineer={eng}
                approved={approved}
                pending={pending}
                inProgress={inProgress}
                totalReqs={totalReqs}
              />
            );
          })}
          {engineers.length === 0 && (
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
