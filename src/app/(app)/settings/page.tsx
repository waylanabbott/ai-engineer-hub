import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { SettingsClient } from "./settings-client";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: githubConnection }, { data: githubRepos }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase
        .from("github_connections")
        .select("github_username, avatar_url, connected_at, last_synced_at")
        .eq("user_id", user.id)
        .single(),
      supabase
        .from("github_repos")
        .select("id")
        .eq("user_id", user.id),
    ]);

  if (!profile) redirect("/login");

  return (
    <SettingsClient
      profile={profile}
      email={user.email ?? ""}
      githubConnection={githubConnection}
      githubRepoCount={githubRepos?.length ?? 0}
    />
  );
}
