"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateSubmissionStatus(
  requirementId: string,
  status: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const now = new Date().toISOString();

  const { error } = await supabase.from("submissions").upsert(
    {
      user_id: user.id,
      requirement_id: requirementId,
      status,
      is_current: true,
      submitted_at: status === "submitted" ? now : undefined,
      reviewed_at: status === "approved" ? now : undefined,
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

  const requirementId = formData.get("requirementId") as string;
  const proofUrl = formData.get("proofUrl") as string | null;
  const proofNotes = formData.get("proofNotes") as string | null;
  const status = (formData.get("status") as string) || "submitted";

  const { error } = await supabase.from("submissions").upsert(
    {
      user_id: user.id,
      requirement_id: requirementId,
      status,
      proof_url: proofUrl || undefined,
      proof_notes: proofNotes || undefined,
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
