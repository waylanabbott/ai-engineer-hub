"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createDoc(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const title = formData.get("title") as string;
  const doc_type = formData.get("doc_type") as string | null;
  const url = formData.get("url") as string;
  const level_target = formData.get("level_target")
    ? Number(formData.get("level_target"))
    : null;

  const { error } = await supabase.from("internal_docs").insert({
    user_id: user.id,
    title,
    doc_type: doc_type || null,
    url,
    level_target,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/docs");
  revalidatePath("/");
}

export async function updateDoc(id: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const title = formData.get("title") as string;
  const doc_type = formData.get("doc_type") as string | null;
  const url = formData.get("url") as string;
  const level_target = formData.get("level_target")
    ? Number(formData.get("level_target"))
    : null;

  const { error } = await supabase
    .from("internal_docs")
    .update({
      title,
      doc_type: doc_type || null,
      url,
      level_target,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/docs");
  revalidatePath("/");
}

export async function deleteDoc(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("internal_docs")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/docs");
  revalidatePath("/");
}
