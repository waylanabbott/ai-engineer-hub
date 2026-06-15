import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { CurriculumClient } from "./curriculum-client";
import { autoVerifyPromptRequirements } from "@/lib/actions/curriculum";
import type { Tables } from "@/lib/supabase/types";

export const metadata: Metadata = { title: "Curriculum" };

export default async function CurriculumPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  await autoVerifyPromptRequirements();

  const [reqResult, subResult, matchResult] = await Promise.all([
    supabase
      .from("requirements")
      .select("*")
      .order("level")
      .order("display_order")
      .order("title"),
    user
      ? supabase
          .from("submissions")
          .select("*")
          .eq("user_id", user.id)
          .eq("is_current", true)
      : Promise.resolve({ data: [] as Tables<"submissions">[] }),
    user
      ? supabase
          .from("github_requirement_matches")
          .select("requirement_id, confidence, reasoning, status, github_repos(name, full_name, html_url)")
          .eq("user_id", user.id)
          .neq("status", "dismissed")
          .gte("confidence", 0.4)
          .order("confidence", { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);

  const requirements: Tables<"requirements">[] = reqResult.data ?? [];
  const submissions: Tables<"submissions">[] = subResult.data ?? [];

  const submissionMap = new Map(
    submissions.map((s) => [s.requirement_id, s])
  );

  type MatchInfo = {
    confidence: number;
    reasoning: string | null;
    status: string;
    repo_name: string;
    repo_full_name: string;
    repo_url: string;
  };

  const matchMap = new Map<string, MatchInfo>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  for (const m of (matchResult.data ?? []) as any[]) {
    if (!matchMap.has(m.requirement_id)) {
      matchMap.set(m.requirement_id, {
        confidence: m.confidence,
        reasoning: m.reasoning,
        status: m.status,
        repo_name: m.github_repos?.name ?? "",
        repo_full_name: m.github_repos?.full_name ?? "",
        repo_url: m.github_repos?.html_url ?? "",
      });
    }
  }

  const enriched = requirements.map((r) => ({
    ...r,
    status: submissionMap.get(r.id)?.status ?? "todo",
    githubMatch: matchMap.get(r.id) ?? null,
  }));

  const categories = [...new Set(requirements.map((r) => r.category))].sort();

  return <CurriculumClient requirements={enriched} categories={categories} />;
}
