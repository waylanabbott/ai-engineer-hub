"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createPR(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const pr_url = formData.get("pr_url") as string;
  const repo = formData.get("repo") as string | null;
  const title = formData.get("title") as string | null;
  const description = formData.get("description") as string | null;
  const merged_at = formData.get("merged_at") as string | null;

  const { error } = await supabase.from("open_claw_prs").insert({
    user_id: user.id,
    pr_url,
    repo: repo || null,
    title: title || null,
    description: description || null,
    merged_at: merged_at || null,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/prs");
  revalidatePath("/");
}

export async function updatePR(id: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const pr_url = formData.get("pr_url") as string;
  const repo = formData.get("repo") as string | null;
  const title = formData.get("title") as string | null;
  const description = formData.get("description") as string | null;
  const merged_at = formData.get("merged_at") as string | null;

  const { error } = await supabase
    .from("open_claw_prs")
    .update({
      pr_url,
      repo: repo || null,
      title: title || null,
      description: description || null,
      merged_at: merged_at || null,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/prs");
  revalidatePath("/");
}

export async function deletePR(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("open_claw_prs")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/prs");
  revalidatePath("/");
}
