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
    .select("role, email")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin" && !profile?.email?.endsWith("@getdavid.ai")) {
    throw new Error("Forbidden");
  }

  return supabase;
}

export async function createRequirement(formData: FormData) {
  const supabase = await requireAdmin();

  const id = formData.get("id") as string;
  const title = formData.get("title") as string;
  const level = Number(formData.get("level"));
  const track = formData.get("track") as string;
  const category = formData.get("category") as string;
  const description = (formData.get("description") as string) || null;
  const source_url = (formData.get("source_url") as string) || null;
  const proof_type = formData.get("proof_type") as string;
  const acceptance_criteria = formData.get("acceptance_criteria") as string;
  const target_count = formData.get("target_count")
    ? Number(formData.get("target_count"))
    : null;
  const display_order = Number(formData.get("display_order") || 0);

  const { error } = await supabase.from("requirements").insert({
    id,
    title,
    level,
    track,
    category,
    description,
    source_url,
    proof_type,
    acceptance_criteria,
    target_count,
    display_order,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/admin/curriculum");
}

export async function updateRequirement(id: string, formData: FormData) {
  const supabase = await requireAdmin();

  const title = formData.get("title") as string;
  const level = Number(formData.get("level"));
  const track = formData.get("track") as string;
  const category = formData.get("category") as string;
  const description = (formData.get("description") as string) || null;
  const source_url = (formData.get("source_url") as string) || null;
  const proof_type = formData.get("proof_type") as string;
  const acceptance_criteria = formData.get("acceptance_criteria") as string;
  const target_count = formData.get("target_count")
    ? Number(formData.get("target_count"))
    : null;
  const display_order = Number(formData.get("display_order") || 0);

  const { error } = await supabase
    .from("requirements")
    .update({
      title,
      level,
      track,
      category,
      description,
      source_url,
      proof_type,
      acceptance_criteria,
      target_count,
      display_order,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/curriculum");
}

export async function deleteRequirement(id: string) {
  const supabase = await requireAdmin();

  const { error: subError } = await supabase
    .from("submissions")
    .delete()
    .eq("requirement_id", id);

  if (subError) throw new Error(subError.message);

  const { error } = await supabase.from("requirements").delete().eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/admin/curriculum");
}
