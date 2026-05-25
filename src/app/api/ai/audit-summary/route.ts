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

  const { findings, auditType, clientName } = await request.json();

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-5-20250514",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Synthesize these audit findings into an executive summary.

Audit type: ${auditType}
Client: ${clientName || "Not specified"}

Findings:
${JSON.stringify(findings, null, 2)}

Provide:
1. A 2-3 paragraph executive summary
2. Top 3 key recommendations

Format as JSON: { "summary": string, "key_recommendations": string[] }`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    return NextResponse.json({ error: "Unexpected response" }, { status: 500 });
  }

  try {
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    const result = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ raw: content.text });
  }
}
