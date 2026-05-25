"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createLead(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const name = formData.get("name") as string;
  const company = formData.get("company") as string | null;
  const source = formData.get("source") as string | null;
  const stage = (formData.get("stage") as string) || "sourced";
  const notes = formData.get("notes") as string | null;

  const { error } = await supabase.from("leads").insert({
    user_id: user.id,
    name,
    company: company || null,
    source: source || null,
    stage,
    notes: notes || null,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/leads");
  revalidatePath("/");
}

export async function updateLead(id: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const name = formData.get("name") as string;
  const company = formData.get("company") as string | null;
  const source = formData.get("source") as string | null;
  const stage = formData.get("stage") as string;
  const notes = formData.get("notes") as string | null;

  const { error } = await supabase
    .from("leads")
    .update({
      name,
      company: company || null,
      source: source || null,
      stage,
      notes: notes || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/leads");
  revalidatePath("/");
}

export async function deleteLead(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("leads")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/leads");
  revalidatePath("/");
}

export async function addInteraction(leadId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const interaction_type = formData.get("interaction_type") as string;
  const occurred_at =
    (formData.get("occurred_at") as string) || new Date().toISOString();
  const summary = formData.get("summary") as string;
  const next_step = formData.get("next_step") as string | null;

  const { error } = await supabase.from("lead_interactions").insert({
    lead_id: leadId,
    interaction_type,
    occurred_at,
    summary,
    next_step: next_step || null,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/leads");
}
