import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  fetchUserRepos,
  fetchRepoLanguages,
  fetchRepoReadme,
} from "@/lib/github";
import Anthropic from "@anthropic-ai/sdk";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  // Determine which user to sync
  let userId: string | null = null;

  // Cron job: sync all users (validated by Vercel cron secret)
  const cronSecret = request.headers.get("authorization")?.replace("Bearer ", "");
  const isCron =
    cronSecret && process.env.CRON_SECRET && cronSecret === process.env.CRON_SECRET;

  if (isCron) {
    // Sync all connected users
    const { data: connections } = await supabase
      .from("github_connections")
      .select("user_id, access_token, github_username");

    if (!connections || connections.length === 0) {
      return NextResponse.json({ synced: 0 });
    }

    const results = [];
    for (const conn of connections) {
      try {
        const count = await syncUser(supabase, conn.user_id, conn.access_token);
        results.push({ user: conn.github_username, repos: count });
      } catch (err) {
        results.push({
          user: conn.github_username,
          error: err instanceof Error ? err.message : "unknown",
        });
      }
    }

    return NextResponse.json({ synced: results.length, results });
  }

  // Manual sync: current authenticated user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  userId = user.id;

  const { data: connection } = await supabase
    .from("github_connections")
    .select("access_token")
    .eq("user_id", userId)
    .single();

  if (!connection) {
    return NextResponse.json({ error: "GitHub not connected" }, { status: 400 });
  }

  try {
    const repoCount = await syncUser(supabase, userId, connection.access_token);
    return NextResponse.json({ synced: repoCount });
  } catch (err) {
    console.error("Sync error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sync failed" },
      { status: 502 }
    );
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function syncUser(supabase: any, userId: string, accessToken: string) {
  const repos = await fetchUserRepos(accessToken);

  // Upsert repos
  for (const repo of repos) {
    const languages = await fetchRepoLanguages(accessToken, repo.full_name);

    await supabase.from("github_repos").upsert(
      {
        user_id: userId,
        github_repo_id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description,
        html_url: repo.html_url,
        homepage: repo.homepage,
        language: repo.language,
        languages,
        topics: repo.topics,
        is_fork: repo.fork,
        stargazers_count: repo.stargazers_count,
        pushed_at: repo.pushed_at,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,github_repo_id" }
    );
  }

  // Find repos needing AI analysis (new or pushed since last analysis)
  const { data: existingRepos } = await supabase
    .from("github_repos")
    .select("id, full_name, name, description, language, languages, topics, homepage, pushed_at, ai_analyzed_at")
    .eq("user_id", userId)
    .eq("is_fork", false);

  const needsAnalysis = (existingRepos ?? []).filter(
    (r: { pushed_at: string | null; ai_analyzed_at: string | null }) =>
      !r.ai_analyzed_at ||
      (r.pushed_at && new Date(r.pushed_at) > new Date(r.ai_analyzed_at))
  );

  if (needsAnalysis.length > 0) {
    // Fetch READMEs for repos needing analysis
    for (const repo of needsAnalysis) {
      const readme = await fetchRepoReadme(accessToken, repo.full_name);
      if (readme) {
        await supabase
          .from("github_repos")
          .update({ readme_excerpt: readme })
          .eq("id", repo.id);
      }
      repo.readme_excerpt = readme;
    }

    // Get curriculum requirements for matching
    const { data: requirements } = await supabase
      .from("requirements")
      .select("id, title, description, track, level, acceptance_criteria, proof_type");

    if (requirements && requirements.length > 0) {
      await analyzeAndMatch(supabase, userId, needsAnalysis, requirements);
    }
  }

  // Update last_synced_at
  await supabase
    .from("github_connections")
    .update({ last_synced_at: new Date().toISOString() })
    .eq("user_id", userId);

  return repos.length;
}

type RepoForAnalysis = {
  id: string;
  full_name: string;
  name: string;
  description: string | null;
  language: string | null;
  languages: Record<string, number>;
  topics: string[];
  homepage: string | null;
  readme_excerpt: string | null;
};

type Requirement = {
  id: string;
  title: string;
  description: string | null;
  track: string;
  level: number;
  acceptance_criteria: string | null;
  proof_type: string;
};

async function analyzeAndMatch(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  userId: string,
  repos: RepoForAnalysis[],
  requirements: Requirement[]
) {
  const anthropic = new Anthropic();

  const repoSummaries = repos.map((r) => ({
    id: r.id,
    name: r.full_name,
    description: r.description,
    language: r.language,
    languages: Object.keys(r.languages),
    topics: r.topics,
    has_live_url: !!r.homepage,
    readme: r.readme_excerpt?.slice(0, 1500) ?? null,
  }));

  const reqSummaries = requirements.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    track: r.track,
    level: r.level,
    criteria: r.acceptance_criteria,
  }));

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-5-20250514",
    max_tokens: 4096,
    system:
      "You are analyzing GitHub repositories to determine which curriculum requirements they might fulfill. Be conservative — only match when there is clear evidence from the repo's tech stack, description, or README. Return valid JSON only.",
    messages: [
      {
        role: "user",
        content: `Analyze these GitHub repositories and match them against curriculum requirements.

REPOSITORIES:
${JSON.stringify(repoSummaries, null, 2)}

REQUIREMENTS:
${JSON.stringify(reqSummaries, null, 2)}

For each match, provide:
- repo_id: the repo's id field
- requirement_id: the requirement's id field
- confidence: 0.0 to 1.0 (only include matches >= 0.4)
- reasoning: one sentence explaining the match
- technologies: detected technologies in the repo (array of strings)
- summary: one-line description of what the repo does

Return JSON: {"matches": [...], "repo_analyses": [{"repo_id": "...", "summary": "...", "technologies": [...]}]}`,
      },
      { role: "assistant", content: "{" },
    ],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";

  try {
    const result = JSON.parse("{" + text);

    // Update repo AI analysis
    for (const analysis of result.repo_analyses ?? []) {
      await supabase
        .from("github_repos")
        .update({
          ai_summary: analysis.summary,
          ai_technologies: analysis.technologies ?? [],
          ai_analyzed_at: new Date().toISOString(),
        })
        .eq("id", analysis.repo_id);
    }

    // Upsert matches
    for (const match of result.matches ?? []) {
      if (match.confidence < 0.4) continue;

      await supabase.from("github_requirement_matches").upsert(
        {
          user_id: userId,
          github_repo_id: match.repo_id,
          requirement_id: match.requirement_id,
          confidence: match.confidence,
          reasoning: match.reasoning,
        },
        { onConflict: "github_repo_id,requirement_id" }
      );
    }
  } catch (err) {
    console.error("Failed to parse AI response:", err);
  }
}
