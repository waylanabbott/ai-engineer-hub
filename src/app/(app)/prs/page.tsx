import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";
import { PRsClient } from "./prs-client";

export const metadata: Metadata = { title: "PRs — Progress Hub" };

export default async function PRsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: prs } = user
    ? await supabase
        .from("open_claw_prs")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
    : { data: [] as Tables<"open_claw_prs">[] };

  return <PRsClient prs={prs ?? []} />;
}
