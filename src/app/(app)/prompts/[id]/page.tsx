import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { PromptDetail } from "./prompt-detail";

export const metadata: Metadata = { title: "Prompt — Progress Hub" };

export default async function PromptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) notFound();

  const promptResult = await supabase
    .from("prompts")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!promptResult.data) notFound();

  const iterationsResult = await supabase
    .from("prompt_iterations")
    .select("*")
    .eq("prompt_id", id)
    .order("version", { ascending: false });

  return (
    <PromptDetail
      prompt={promptResult.data}
      iterations={iterationsResult.data ?? []}
    />
  );
}
