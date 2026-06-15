"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createNotification } from "./notifications";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", user.id)
    .single();

  const isAdmin =
    profile?.role === "admin" ||
    profile?.email?.endsWith("@getdavid.ai");
  if (!isAdmin) throw new Error("Forbidden");

  return { supabase, user };
}

async function getRequirementTitle(
  supabase: Awaited<ReturnType<typeof createClient>>,
  requirementId: string
): Promise<string> {
  const { data } = await supabase
    .from("requirements")
    .select("title")
    .eq("id", requirementId)
    .single();
  return data?.title ?? "a requirement";
}

export async function adminApproveSubmission(
  userId: string,
  requirementId: string,
  notes?: string
) {
  const { supabase, user } = await requireAdmin();

  const { error } = await supabase
    .from("submissions")
    .update({
      status: "approved",
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      review_notes: notes || null,
    })
    .eq("user_id", userId)
    .eq("requirement_id", requirementId)
    .eq("is_current", true);

  if (error) throw new Error(error.message);

  // Send notification to the engineer
  const title = await getRequirementTitle(supabase, requirementId);
  await createNotification(
    userId,
    "submission_approved",
    "Submission Approved",
    `Your submission for "${title}" has been approved.`,
    `/curriculum`
  ).catch(() => {
    // Don't fail the approve action if notification fails
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/${userId}`);
}

export async function adminUpdateEngineerLevel(
  userId: string,
  level: number
) {
  const { supabase } = await requireAdmin();

  const { error } = await supabase
    .from("profiles")
    .update({ current_level: level })
    .eq("id", userId);

  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  revalidatePath(`/admin/${userId}`);
}

export async function adminRejectSubmission(
  userId: string,
  requirementId: string,
  notes: string
) {
  const { supabase, user } = await requireAdmin();

  const { error } = await supabase
    .from("submissions")
    .update({
      status: "needs_revision",
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      review_notes: notes,
    })
    .eq("user_id", userId)
    .eq("requirement_id", requirementId)
    .eq("is_current", true);

  if (error) throw new Error(error.message);

  // Send notification to the engineer
  const title = await getRequirementTitle(supabase, requirementId);
  await createNotification(
    userId,
    "submission_rejected",
    "Revision Requested",
    `Your submission for "${title}" needs revision: ${notes}`,
    `/curriculum`
  ).catch(() => {
    // Don't fail the reject action if notification fails
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/${userId}`);
}
