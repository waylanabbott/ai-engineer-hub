import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { CurriculumClient } from "./curriculum-client";
import type { Tables } from "@/lib/supabase/types";

export const metadata: Metadata = { title: "Curriculum — Progress Hub" };

export default async function CurriculumPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [reqResult, subResult] = await Promise.all([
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
  ]);

  const requirements: Tables<"requirements">[] = reqResult.data ?? [];
  const submissions: Tables<"submissions">[] = subResult.data ?? [];

  const submissionMap = new Map(
    submissions.map((s) => [s.requirement_id, s])
  );

  const enriched = requirements.map((r) => ({
    ...r,
    status: submissionMap.get(r.id)?.status ?? "todo",
  }));

  const categories = [...new Set(requirements.map((r) => r.category))].sort();

  return <CurriculumClient requirements={enriched} categories={categories} />;
}
