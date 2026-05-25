"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createPrompt(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const text = formData.get("original_text") as string;

  const { error } = await supabase.from("prompts").insert({
    user_id: user.id,
    category: formData.get("category") as string,
    title: formData.get("title") as string,
    original_text: text,
    current_text: text,
    improvement_notes: (formData.get("improvement_notes") as string) || null,
    iteration_count: 1,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/prompts");
  revalidatePath("/");
}

export async function updatePrompt(id: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("prompts")
    .update({
      title: formData.get("title") as string,
      category: formData.get("category") as string,
      current_text: formData.get("current_text") as string,
      improvement_notes:
        (formData.get("improvement_notes") as string) || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/prompts");
  revalidatePath(`/prompts/${id}`);
  revalidatePath("/");
}

export async function deletePrompt(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("prompts")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/prompts");
  revalidatePath("/");
}

export async function addIteration(
  promptId: string,
  text: string,
  changeNotes: string | null
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Get current iteration count
  const { data: prompt } = await supabase
    .from("prompts")
    .select("iteration_count")
    .eq("id", promptId)
    .eq("user_id", user.id)
    .single();

  if (!prompt) throw new Error("Prompt not found");

  const newVersion = prompt.iteration_count + 1;

  // Insert iteration and update prompt in parallel
  const [iterResult, promptResult] = await Promise.all([
    supabase.from("prompt_iterations").insert({
      prompt_id: promptId,
      version: newVersion,
      text,
      change_notes: changeNotes,
    }),
    supabase
      .from("prompts")
      .update({
        current_text: text,
        iteration_count: newVersion,
        updated_at: new Date().toISOString(),
      })
      .eq("id", promptId)
      .eq("user_id", user.id),
  ]);

  if (iterResult.error) throw new Error(iterResult.error.message);
  if (promptResult.error) throw new Error(promptResult.error.message);

  revalidatePath(`/prompts/${promptId}`);
  revalidatePath("/prompts");
  revalidatePath("/");
}
