"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Save, Loader2, Sparkles } from "lucide-react";
import { updatePrompt, addIteration } from "@/lib/actions/prompts";
import { toast } from "sonner";
import type { Tables } from "@/lib/supabase/types";

export function PromptDetail({
  prompt,
  iterations,
}: {
  prompt: Tables<"prompts">;
  iterations: Tables<"prompt_iterations">[];
}) {
  const [currentText, setCurrentText] = useState(prompt.current_text);
  const [notes, setNotes] = useState(prompt.improvement_notes ?? "");
  const [changeNotes, setChangeNotes] = useState("");
  const [isPending, startTransition] = useTransition();
  const [suggestions, setSuggestions] = useState<
    { improved_text: string; rationale: string }[]
  >([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  function handleSaveIteration() {
    startTransition(async () => {
      try {
        await addIteration(prompt.id, currentText, changeNotes);
        const formData = new FormData();
        formData.set("title", prompt.title);
        formData.set("category", prompt.category);
        formData.set("current_text", currentText);
        formData.set("improvement_notes", notes);
        await updatePrompt(prompt.id, formData);
        setChangeNotes("");
        toast.success("Iteration saved");
      } catch {
        toast.error("Failed to save");
      }
    });
  }

  async function handleGetSuggestions() {
    setLoadingSuggestions(true);
    try {
      const res = await fetch("/api/ai/prompt-suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptText: currentText,
          category: prompt.category,
        }),
      });
      const data = await res.json();
      if (data.suggestions) {
        setSuggestions(data.suggestions);
      }
    } catch {
      toast.error("Failed to get suggestions");
    }
    setLoadingSuggestions(false);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/prompts"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to prompts
      </Link>

      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold">{prompt.title}</h1>
        <Badge variant="outline">{prompt.category.replace("_", " ")}</Badge>
        <Badge variant="secondary">{prompt.iteration_count} iterations</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Original</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground font-mono whitespace-pre-wrap">
              {prompt.original_text}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm">Current</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleGetSuggestions}
              disabled={loadingSuggestions}
            >
              {loadingSuggestions ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
            </Button>
          </CardHeader>
          <CardContent>
            <Textarea
              value={currentText}
              onChange={(e) => setCurrentText(e.target.value)}
              rows={10}
              className="font-mono text-sm"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Improvement Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={10}
              className="text-sm"
              placeholder="What changed and why..."
            />
          </CardContent>
        </Card>
      </div>

      {suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">AI Suggestions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {suggestions.map((s, i) => (
              <div key={i} className="space-y-2">
                <p className="text-xs text-muted-foreground">{s.rationale}</p>
                <div className="flex items-start gap-2">
                  <p className="text-sm font-mono flex-1 bg-muted p-3 rounded-lg whitespace-pre-wrap">
                    {s.improved_text}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentText(s.improved_text)}
                  >
                    Use
                  </Button>
                </div>
                {i < suggestions.length - 1 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="flex items-end gap-4">
        <div className="flex-1 space-y-2">
          <Label>Change notes for this iteration</Label>
          <Textarea
            value={changeNotes}
            onChange={(e) => setChangeNotes(e.target.value)}
            rows={2}
            placeholder="What did you change?"
          />
        </div>
        <Button onClick={handleSaveIteration} disabled={isPending}>
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save iteration
        </Button>
      </div>

      {iterations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Iteration History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {iterations.map((iter) => (
              <div key={iter.id} className="border-l-2 border-muted pl-4">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className="text-xs">v{iter.version}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(iter.created_at).toLocaleDateString()}
                  </span>
                </div>
                {iter.change_notes && (
                  <p className="text-xs text-muted-foreground mb-1">{iter.change_notes}</p>
                )}
                <p className="text-sm font-mono text-muted-foreground line-clamp-3">
                  {iter.text}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
