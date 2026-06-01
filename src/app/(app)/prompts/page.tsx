import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";
import { PromptsClient } from "./prompts-client";

export const metadata: Metadata = { title: "Prompts — Progress Hub" };

export default async function PromptsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: prompts } = user
    ? await supabase
        .from("prompts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
    : { data: [] as Tables<"prompts">[] };

  return <PromptsClient prompts={prompts ?? []} />;
}
