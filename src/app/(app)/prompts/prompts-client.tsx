"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Plus, MessageSquare } from "lucide-react";
import { createPrompt } from "@/lib/actions/prompts";
import type { Tables } from "@/lib/supabase/types";

const CATEGORIES = [
  { value: "summarization", label: "Summarization", target: 5 },
  { value: "data_extraction", label: "Data Extraction", target: 5 },
  { value: "code_generation", label: "Code Generation", target: 5 },
  { value: "classification", label: "Classification", target: 5 },
] as const;

const promptSchema = z.object({
  title: z.string().min(1, "Title is required"),
  category: z.string().min(1, "Category is required"),
  original_text: z.string().min(1, "Prompt text is required"),
});

type PromptFormValues = z.infer<typeof promptSchema>;

export function PromptsClient({ prompts }: { prompts: Tables<"prompts">[] }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<PromptFormValues>({
    resolver: zodResolver(promptSchema),
    defaultValues: {
      title: "",
      category: "summarization",
      original_text: "",
    },
  });

  function onSubmit(values: PromptFormValues) {
    startTransition(async () => {
      try {
        const fd = new FormData();
        fd.set("title", values.title);
        fd.set("category", values.category);
        fd.set("original_text", values.original_text);
        await createPrompt(fd);
        toast.success("Prompt created");
        setOpen(false);
        form.reset();
      } catch {
        toast.error("Failed to create prompt");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Prompt Library</h1>
          <p className="text-sm text-muted-foreground">
            {prompts.length} prompt{prompts.length !== 1 ? "s" : ""} across 4
            categories
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button size="sm">
                <Plus className="h-4 w-4" />
                New Prompt
              </Button>
            }
          />
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>New Prompt</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid gap-4"
            >
              <div className="grid gap-2">
                <Label htmlFor="prompt-title">Title</Label>
                <Input id="prompt-title" {...form.register("title")} />
                {form.formState.errors.title && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.title.message}
                  </p>
                )}
              </div>
              <div className="grid gap-2">
                <Label>Category</Label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <label key={c.value} className="flex items-center gap-1.5">
                      <input
                        type="radio"
                        value={c.value}
                        {...form.register("category")}
                        className="accent-primary"
                      />
                      <span className="text-sm">{c.label}</span>
                    </label>
                  ))}
                </div>
                {form.formState.errors.category && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.category.message}
                  </p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="original_text">Prompt Text</Label>
                <Textarea
                  id="original_text"
                  rows={6}
                  {...form.register("original_text")}
                />
                {form.formState.errors.original_text && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.original_text.message}
                  </p>
                )}
              </div>
              <DialogFooter>
                <DialogClose
                  render={<Button variant="outline" type="button" />}
                >
                  Cancel
                </DialogClose>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Creating..." : "Create Prompt"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="summarization">
        <TabsList>
          {CATEGORIES.map((c) => {
            const count = prompts.filter((p) => p.category === c.value).length;
            return (
              <TabsTrigger key={c.value} value={c.value} className="gap-2">
                {c.label}
                <Badge variant="secondary" className="text-xs">
                  {count}/{c.target}
                </Badge>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {CATEGORIES.map((c) => {
          const filtered = prompts.filter((p) => p.category === c.value);
          return (
            <TabsContent key={c.value} value={c.value} className="mt-4 space-y-3">
              {filtered.length === 0 ? (
                <div className="rounded-lg border border-dashed p-8 text-center">
                  <MessageSquare className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">
                    No {c.label.toLowerCase()} prompts yet
                  </p>
                </div>
              ) : (
                filtered.map((p) => (
                  <Link
                    key={p.id}
                    href={`/prompts/${p.id}`}
                    className="block rounded-lg border bg-card p-4 transition-colors hover:bg-accent/50"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium">{p.title}</h3>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {p.iteration_count} iteration
                          {p.iteration_count !== 1 ? "s" : ""}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(p.updated_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {p.current_text}
                    </p>
                  </Link>
                ))
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}
