"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createAudit(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const audit_type = formData.get("audit_type") as string;
  const client_name = formData.get("client_name") as string | null;
  const is_self_sourced = formData.get("is_self_sourced") === "true";
  const status = (formData.get("status") as string) || "scheduled";
  const scheduled_date = formData.get("scheduled_date") as string | null;

  const { error } = await supabase.from("audits").insert({
    user_id: user.id,
    audit_type,
    client_name: client_name || null,
    is_self_sourced,
    status,
    scheduled_date: scheduled_date || null,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/audits");
  revalidatePath("/");
}

export async function updateAudit(id: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const audit_type = formData.get("audit_type") as string;
  const client_name = formData.get("client_name") as string | null;
  const is_self_sourced = formData.get("is_self_sourced") === "true";
  const status = formData.get("status") as string;
  const scheduled_date = formData.get("scheduled_date") as string | null;
  const delivered_date = formData.get("delivered_date") as string | null;
  const report_url = formData.get("report_url") as string | null;
  const notes = formData.get("notes") as string | null;
  const findingsRaw = formData.get("findings") as string | null;

  let findings = null;
  if (findingsRaw) {
    try {
      findings = JSON.parse(findingsRaw);
    } catch {
      findings = null;
    }
  }

  const { error } = await supabase
    .from("audits")
    .update({
      audit_type,
      client_name: client_name || null,
      is_self_sourced,
      status,
      scheduled_date: scheduled_date || null,
      delivered_date: delivered_date || null,
      report_url: report_url || null,
      notes: notes || null,
      findings,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/audits");
  revalidatePath(`/audits/${id}`);
  revalidatePath("/");
}

export async function deleteAudit(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("audits")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/audits");
  revalidatePath("/");
}
