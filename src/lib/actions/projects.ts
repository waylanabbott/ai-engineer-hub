"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createProject(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase.from("projects").insert({
    user_id: user.id,
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || null,
    level_target: Number(formData.get("level_target")) || 1,
    vercel_url: (formData.get("vercel_url") as string) || null,
    github_url: (formData.get("github_url") as string) || null,
    readme_url: (formData.get("readme_url") as string) || null,
    has_auth: formData.get("has_auth") === "true",
    table_count: Number(formData.get("table_count")) || 0,
    has_rls: formData.get("has_rls") === "true",
    has_api_integration: formData.get("has_api_integration") === "true",
    has_ai_feature: formData.get("has_ai_feature") === "true",
    has_aws_infra: formData.get("has_aws_infra") === "true",
    is_client_facing: formData.get("is_client_facing") === "true",
    notes: (formData.get("notes") as string) || null,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/projects");
  revalidatePath("/");
}

export async function updateProject(id: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("projects")
    .update({
      name: formData.get("name") as string,
      description: (formData.get("description") as string) || null,
      level_target: Number(formData.get("level_target")) || 1,
      vercel_url: (formData.get("vercel_url") as string) || null,
      github_url: (formData.get("github_url") as string) || null,
      readme_url: (formData.get("readme_url") as string) || null,
      has_auth: formData.get("has_auth") === "true",
      table_count: Number(formData.get("table_count")) || 0,
      has_rls: formData.get("has_rls") === "true",
      has_api_integration: formData.get("has_api_integration") === "true",
      has_ai_feature: formData.get("has_ai_feature") === "true",
      has_aws_infra: formData.get("has_aws_infra") === "true",
      is_client_facing: formData.get("is_client_facing") === "true",
      notes: (formData.get("notes") as string) || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  revalidatePath("/");
}

export async function deleteProject(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/projects");
  revalidatePath("/");
}
