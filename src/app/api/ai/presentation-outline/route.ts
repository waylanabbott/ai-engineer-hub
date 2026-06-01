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

  let body: { level: number; completedItems: string[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { level, completedItems } = body;
  if (!level || !Array.isArray(completedItems)) {
    return NextResponse.json({ error: "Missing required fields: level, completedItems" }, { status: 400 });
  }

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250514",
      max_tokens: 2048,
      system: "You are a structured data assistant. Respond with valid JSON only — no markdown, no commentary.",
      messages: [
        {
          role: "user",
          content: `Generate a structured presentation outline for an AI Engineer Level ${level} promotion presentation.

This is a 30-60 minute presentation to leadership covering all work completed at this level.

Completed items for this level:
${completedItems.map((item: string) => `- ${item}`).join("\n")}

Create an outline with 4-6 sections. For each section provide a title, 3-5 bullet points, and estimated duration in minutes.

Return JSON: { "sections": [{ "title": string, "bullets": string[], "duration_minutes": number }] }`,
        },
        { role: "assistant", content: "{" },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json({ error: "Unexpected response format" }, { status: 502 });
    }

    const outline = JSON.parse("{" + content.text);
    return NextResponse.json(outline);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "AI request failed";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
