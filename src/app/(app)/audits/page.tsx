import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";
import { AuditsClient } from "./audits-client";

export const metadata: Metadata = { title: "Audits — Progress Hub" };

export default async function AuditsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: audits } = user
    ? await supabase
        .from("audits")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
    : { data: [] as Tables<"audits">[] };

  return <AuditsClient audits={audits ?? []} />;
}
