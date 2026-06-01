import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";
import { ProjectsClient } from "./projects-client";

export const metadata: Metadata = { title: "Projects — Progress Hub" };

export default async function ProjectsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: projects } = user
    ? await supabase
        .from("projects")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
    : { data: [] as Tables<"projects">[] };

  return <ProjectsClient projects={projects ?? []} />;
}
