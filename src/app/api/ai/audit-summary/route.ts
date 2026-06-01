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

  let body: { findings: unknown; auditType: string; clientName?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { findings, auditType, clientName } = body;
  if (!findings || !auditType) {
    return NextResponse.json({ error: "Missing required fields: findings, auditType" }, { status: 400 });
  }

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250514",
      max_tokens: 1024,
      system: "You are a structured data assistant. Respond with valid JSON only — no markdown, no commentary.",
      messages: [
        {
          role: "user",
          content: `Synthesize these audit findings into an executive summary.

Audit type: ${auditType}
Client: ${clientName || "Not specified"}

Findings:
${JSON.stringify(findings, null, 2)}

Return JSON: { "summary": string, "key_recommendations": string[] }`,
        },
        { role: "assistant", content: "{" },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json({ error: "Unexpected response format" }, { status: 502 });
    }

    const result = JSON.parse("{" + content.text);
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "AI request failed";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
