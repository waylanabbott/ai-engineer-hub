import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { LeadsClient } from "./leads-client";
import type { Tables } from "@/lib/supabase/types";

export const metadata: Metadata = { title: "Leads — Progress Hub" };

export default async function LeadsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [leadsResult, interactionsResult] = await Promise.all([
    user
      ? supabase
          .from("leads")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as Tables<"leads">[] }),
    user
      ? supabase
          .from("lead_interactions")
          .select("*")
          .order("occurred_at", { ascending: false })
      : Promise.resolve({ data: [] as Tables<"lead_interactions">[] }),
  ]);

  return (
    <LeadsClient
      leads={leadsResult.data ?? []}
      interactions={interactionsResult.data ?? []}
    />
  );
}
