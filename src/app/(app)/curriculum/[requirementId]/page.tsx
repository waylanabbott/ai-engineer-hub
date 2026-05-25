import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { RequirementDetail } from "./requirement-detail";

export default async function RequirementDetailPage({
  params,
}: {
  params: Promise<{ requirementId: string }>;
}) {
  const { requirementId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: requirement } = await supabase
    .from("requirements")
    .select("*")
    .eq("id", requirementId)
    .single();

  if (!requirement) notFound();

  const { data: submission } = user
    ? await supabase
        .from("submissions")
        .select("*")
        .eq("requirement_id", requirementId)
        .eq("user_id", user.id)
        .eq("is_current", true)
        .maybeSingle()
    : { data: null };

  return (
    <RequirementDetail requirement={requirement} submission={submission} />
  );
}
