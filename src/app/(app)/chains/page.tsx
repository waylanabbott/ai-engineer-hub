import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";
import { ChainsClient } from "./chains-client";

export const metadata: Metadata = { title: "Chains — Progress Hub" };

export default async function ChainsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: chains } = user
    ? await supabase
        .from("prompt_chains")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
    : { data: [] as Tables<"prompt_chains">[] };

  return <ChainsClient chains={chains ?? []} />;
}
