"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod/v4";

const statusSchema = z.enum(["todo", "in_progress", "submitted", "approved", "needs_revision"]);

export async function updateSubmissionStatus(
  requirementId: string,
  status: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const parsedStatus = statusSchema.parse(status);
  const reqId = z.string().min(1).parse(requirementId);

  const now = new Date().toISOString();

  const { error } = await supabase.from("submissions").upsert(
    {
      user_id: user.id,
      requirement_id: reqId,
      status: parsedStatus,
      is_current: true,
      submitted_at: parsedStatus === "submitted" ? now : undefined,
      reviewed_at: parsedStatus === "approved" ? now : undefined,
    },
    { onConflict: "user_id,requirement_id,is_current" }
  );

  if (error) throw new Error(error.message);

  revalidatePath("/curriculum");
  revalidatePath("/");
}

export async function submitProof(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const requirementId = z.string().min(1).parse(formData.get("requirementId"));
  const rawUrl = (formData.get("proofUrl") as string)?.trim() || undefined;
  const proofUrl = rawUrl ? z.string().url().parse(rawUrl) : undefined;
  const proofNotes = z.string().max(10000).optional().parse(formData.get("proofNotes") || undefined);
  const status = statusSchema.parse(formData.get("status") || "submitted");

  const { error } = await supabase.from("submissions").upsert(
    {
      user_id: user.id,
      requirement_id: requirementId,
      status,
      proof_url: proofUrl,
      proof_notes: proofNotes,
      is_current: true,
      submitted_at: new Date().toISOString(),
    },
    { onConflict: "user_id,requirement_id,is_current" }
  );

  if (error) throw new Error(error.message);

  revalidatePath("/curriculum");
  revalidatePath(`/curriculum/${requirementId}`);
  revalidatePath("/");
}

export async function quickMarkComplete(requirementId: string) {
  return updateSubmissionStatus(requirementId, "approved");
}

const PROMPT_REQ_MAP: Record<string, string> = {
  summarization: "l1-pl-summarization",
  data_extraction: "l1-pl-extraction",
  code_generation: "l1-pl-code",
  classification: "l1-pl-classification",
};

export async function autoVerifyPromptRequirements() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const [{ data: prompts }, { data: submissions }] = await Promise.all([
    supabase
      .from("prompts")
      .select("category")
      .eq("user_id", user.id),
    supabase
      .from("submissions")
      .select("requirement_id, status")
      .eq("user_id", user.id)
      .eq("is_current", true)
      .in("requirement_id", Object.values(PROMPT_REQ_MAP)),
  ]);

  if (!prompts) return;

  const counts: Record<string, number> = {};
  for (const p of prompts) {
    counts[p.category] = (counts[p.category] || 0) + 1;
  }

  const subMap = new Map(
    (submissions ?? []).map((s) => [s.requirement_id, s.status])
  );

  const now = new Date().toISOString();
  for (const [category, reqId] of Object.entries(PROMPT_REQ_MAP)) {
    const count = counts[category] || 0;
    const currentStatus = subMap.get(reqId);
    if (count >= 5 && currentStatus !== "approved") {
      await supabase.from("submissions").upsert(
        {
          user_id: user.id,
          requirement_id: reqId,
          status: "approved",
          proof_notes: `Auto-verified: ${count} ${category.replace("_", " ")} prompts found in library with iterations.`,
          is_current: true,
          submitted_at: now,
          reviewed_at: now,
        },
        { onConflict: "user_id,requirement_id,is_current" }
      );
    }
  }
}
