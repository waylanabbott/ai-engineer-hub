import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";
import { ProjectsClient } from "./projects-client";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: projects }, { data: githubRepos }] = await Promise.all([
    user
      ? supabase
          .from("projects")
          .select("*")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false })
      : Promise.resolve({ data: [] as Tables<"projects">[] }),
    user
      ? supabase
          .from("github_repos")
          .select("*")
          .eq("user_id", user.id)
          .eq("is_fork", false)
          .order("pushed_at", { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);

  return (
    <ProjectsClient
      projects={projects ?? []}
      githubRepos={(githubRepos as GitHubRepo[]) ?? []}
    />
  );
}

type GitHubRepo = {
  id: string;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  pushed_at: string | null;
  ai_summary: string | null;
  ai_technologies: string[];
};
