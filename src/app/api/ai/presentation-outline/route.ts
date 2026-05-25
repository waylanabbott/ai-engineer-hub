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

  const { level, completedItems } = await request.json();

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-5-20250514",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `Generate a structured presentation outline for an AI Engineer Level ${level} promotion presentation.

This is a 30-60 minute presentation to leadership covering all work completed at this level.

Completed items for this level:
${completedItems.map((item: string) => `- ${item}`).join("\n")}

Create an outline with 4-6 sections. For each section provide:
- A clear title
- 3-5 bullet points of what to cover
- Estimated duration in minutes

Format as JSON: { "sections": [{ "title": string, "bullets": string[], "duration_minutes": number }] }`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    return NextResponse.json({ error: "Unexpected response" }, { status: 500 });
  }

  try {
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    const outline = jsonMatch ? JSON.parse(jsonMatch[0]) : { sections: [] };
    return NextResponse.json(outline);
  } catch {
    return NextResponse.json({ raw: content.text });
  }
}
