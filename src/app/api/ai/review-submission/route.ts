import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { anthropic } from "@/lib/anthropic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", user.id)
    .single();

  if (
    profile?.role !== "admin" &&
    !profile?.email?.endsWith("@getdavid.ai")
  ) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  let body: {
    requirementTitle: string;
    requirementDescription: string;
    acceptanceCriteria: string;
    proofNotes: string | null;
    proofUrl: string | null;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250514",
      max_tokens: 512,
      system:
        "You are a submission reviewer for an AI Engineering curriculum. Be direct and fair. Respond with valid JSON only.",
      messages: [
        {
          role: "user",
          content: `Review this submission against the requirement.

Requirement: ${body.requirementTitle}
Description: ${body.requirementDescription}
Acceptance criteria: ${body.acceptanceCriteria}

Submitted proof:
${body.proofUrl ? `URL: ${body.proofUrl}` : "No URL provided"}
${body.proofNotes ? `Content: ${body.proofNotes.slice(0, 3000)}` : "No text provided"}

Score 1-10, give a one-line verdict (approve/needs work/reject), and list specific gaps if any.

Return JSON: { "score": number, "verdict": "approve" | "needs_work" | "reject", "summary": string, "gaps": string[] }`,
        },
        { role: "assistant", content: "{" },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { error: "Unexpected response" },
        { status: 502 }
      );
    }

    const result = JSON.parse("{" + content.text);
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "AI request failed";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
