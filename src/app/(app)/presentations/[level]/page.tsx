import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PresentationPrep } from "./presentation-prep";

export const metadata: Metadata = { title: "Presentation Prep — Progress Hub" };

export default async function PresentationLevelPage({
  params,
}: {
  params: Promise<{ level: string }>;
}) {
  const { level: levelStr } = await params;
  const level = parseInt(levelStr, 10) as 1 | 2 | 3;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [presResult, reqResult, subResult] = await Promise.all([
    user
      ? supabase
          .from("presentations")
          .select("*")
          .eq("user_id", user.id)
          .eq("level", level)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("requirements")
      .select("id, title")
      .eq("level", level)
      .order("display_order"),
    user
      ? supabase
          .from("submissions")
          .select("requirement_id, status")
          .eq("user_id", user.id)
          .eq("is_current", true)
          .eq("status", "approved")
      : Promise.resolve({ data: [] as { requirement_id: string; status: string }[] }),
  ]);

  const submissions: { requirement_id: string; status: string }[] = subResult.data ?? [];
  const requirements: { id: string; title: string }[] = reqResult.data ?? [];

  const completedIds = new Set(
    submissions.map((s) => s.requirement_id)
  );

  const completedItems = requirements
    .filter((r) => completedIds.has(r.id))
    .map((r) => r.title);

  return (
    <PresentationPrep
      level={level}
      presentation={presResult.data}
      completedItems={completedItems}
      totalItems={requirements.length}
    />
  );
}
