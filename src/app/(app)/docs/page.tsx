import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";
import { DocsClient } from "./docs-client";

export const metadata: Metadata = { title: "Docs — Progress Hub" };

export default async function DocsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: docs } = user
    ? await supabase
        .from("internal_docs")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
    : { data: [] as Tables<"internal_docs">[] };

  return <DocsClient docs={docs ?? []} />;
}
