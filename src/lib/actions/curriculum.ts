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
  const reqId = z.string().uuid().parse(requirementId);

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

  const requirementId = z.string().uuid().parse(formData.get("requirementId"));
  const proofUrl = z.string().url().optional().parse(formData.get("proofUrl") || undefined);
  const proofNotes = z.string().max(2000).optional().parse(formData.get("proofNotes") || undefined);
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
