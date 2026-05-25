"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Sparkles, Loader2, Save } from "lucide-react";
import { upsertPresentation } from "@/lib/actions/presentations";
import { toast } from "sonner";
import type { Tables } from "@/lib/supabase/types";

export function PresentationPrep({
  level,
  presentation,
  completedItems,
  totalItems,
}: {
  level: 1 | 2 | 3;
  presentation: Tables<"presentations"> | null;
  completedItems: string[];
  totalItems: number;
}) {
  const [outline, setOutline] = useState(presentation?.outline_md ?? "");
  const [status, setStatus] = useState(presentation?.status ?? "not_started");
  const [generating, setGenerating] = useState(false);
  const [isPending, startTransition] = useTransition();

  async function generateOutline() {
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/presentation-outline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level, completedItems }),
      });

      if (!res.ok) throw new Error("Failed to generate outline");

      const data = await res.json();
      if (data.sections) {
        const md = data.sections
          .map(
            (s: { title: string; bullets: string[]; duration_minutes: number }) =>
              `## ${s.title} (~${s.duration_minutes} min)\n${s.bullets.map((b: string) => `- ${b}`).join("\n")}`
          )
          .join("\n\n");
        setOutline(md);
        toast.success("Outline generated");
      } else if (data.raw) {
        setOutline(data.raw);
      }
    } catch {
      toast.error("Failed to generate outline");
    }
    setGenerating(false);
  }

  function handleSave() {
    startTransition(async () => {
      try {
        await upsertPresentation(level, { status, outline_md: outline });
        toast.success("Presentation saved");
      } catch {
        toast.error("Failed to save");
      }
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/presentations"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to presentations
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold">Level {level} Presentation</h1>
            <LevelBadge level={level} />
          </div>
          <p className="text-sm text-muted-foreground">
            {completedItems.length} / {totalItems} requirements completed for this level
          </p>
        </div>
        <Select value={status} onValueChange={(v) => v !== null && setStatus(v)}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="not_started">Not Started</SelectItem>
            <SelectItem value="drafting">Drafting</SelectItem>
            <SelectItem value="rehearsing">Rehearsing</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm">Completed Items</CardTitle>
          <Badge variant="outline">{completedItems.length} items</Badge>
        </CardHeader>
        <CardContent>
          {completedItems.length > 0 ? (
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground max-h-40 overflow-y-auto">
              {completedItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No completed items yet. Complete curriculum requirements to populate your presentation.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm">Presentation Outline</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={generateOutline}
            disabled={generating || completedItems.length === 0}
          >
            {generating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate with AI
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent>
          <Textarea
            value={outline}
            onChange={(e) => setOutline(e.target.value)}
            placeholder="Your presentation outline will appear here. Click 'Generate with AI' to create one from your completed items, or write your own."
            rows={16}
            className="font-mono text-sm"
          />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save presentation
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
