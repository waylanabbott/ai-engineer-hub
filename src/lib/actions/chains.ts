"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createChain(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const stepsRaw = formData.get("steps") as string;
  let steps = null;
  if (stepsRaw) {
    try {
      steps = JSON.parse(stepsRaw);
    } catch {
      // leave as null
    }
  }

  const { error } = await supabase.from("prompt_chains").insert({
    user_id: user.id,
    name: formData.get("name") as string,
    business_problem: formData.get("business_problem") as string,
    architecture_md: (formData.get("architecture_md") as string) || null,
    steps,
    total_cost_per_run:
      Number(formData.get("total_cost_per_run")) || null,
    model_choices_rationale:
      (formData.get("model_choices_rationale") as string) || null,
    demo_url: (formData.get("demo_url") as string) || null,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/chains");
  revalidatePath("/");
}

export async function updateChain(id: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const stepsRaw = formData.get("steps") as string;
  let steps = undefined;
  if (stepsRaw) {
    try {
      steps = JSON.parse(stepsRaw);
    } catch {
      // leave as undefined (won't update)
    }
  }

  const { error } = await supabase
    .from("prompt_chains")
    .update({
      name: formData.get("name") as string,
      business_problem: formData.get("business_problem") as string,
      architecture_md:
        (formData.get("architecture_md") as string) || null,
      steps,
      total_cost_per_run:
        Number(formData.get("total_cost_per_run")) || null,
      model_choices_rationale:
        (formData.get("model_choices_rationale") as string) || null,
      demo_url: (formData.get("demo_url") as string) || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/chains");
  revalidatePath(`/chains/${id}`);
  revalidatePath("/");
}

export async function deleteChain(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("prompt_chains")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/chains");
  revalidatePath("/");
}
