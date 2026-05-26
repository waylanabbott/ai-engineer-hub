"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") throw new Error("Forbidden");

  return { supabase, user };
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

  revalidatePath("/admin");
  revalidatePath(`/admin/${userId}`);
}
