"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Plus, Link2, ExternalLink } from "lucide-react";
import { createChain } from "@/lib/actions/chains";
import type { Tables } from "@/lib/supabase/types";

const chainSchema = z.object({
  name: z.string().min(1, "Name is required"),
  business_problem: z.string().min(1, "Business problem is required"),
  architecture_md: z.string().optional(),
  model_choices_rationale: z.string().optional(),
  total_cost_per_run: z.string().optional(),
  demo_url: z.string().optional(),
});

type ChainFormValues = z.infer<typeof chainSchema>;

function extractModels(chain: Tables<"prompt_chains">): string[] {
  if (!chain.steps || !Array.isArray(chain.steps)) return [];
  const models = new Set<string>();
  for (const step of chain.steps) {
    if (
      typeof step === "object" &&
      step !== null &&
      "model" in step &&
      typeof step.model === "string"
    ) {
      models.add(step.model);
    }
  }
  return Array.from(models);
}

export function ChainsClient({
  chains,
}: {
  chains: Tables<"prompt_chains">[];
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<ChainFormValues>({
    resolver: zodResolver(chainSchema),
    defaultValues: {
      name: "",
      business_problem: "",
      architecture_md: "",
      model_choices_rationale: "",
      total_cost_per_run: "",
      demo_url: "",
    },
  });

  function onSubmit(values: ChainFormValues) {
    startTransition(async () => {
      try {
        const fd = new FormData();
        fd.set("name", values.name);
        fd.set("business_problem", values.business_problem);
        fd.set("architecture_md", values.architecture_md ?? "");
        fd.set("model_choices_rationale", values.model_choices_rationale ?? "");
        fd.set("total_cost_per_run", values.total_cost_per_run ?? "");
        fd.set("demo_url", values.demo_url ?? "");
        await createChain(fd);
        toast.success("Chain created");
        setOpen(false);
        form.reset();
      } catch {
        toast.error("Failed to create chain");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Prompt Chains</h1>
          <p className="text-sm text-muted-foreground">
            {chains.length} chain{chains.length !== 1 ? "s" : ""} documented
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Add Chain
              </Button>
            }
          />
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>New Prompt Chain</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid gap-4"
            >
              <div className="grid gap-2">
                <Label htmlFor="chain-name">Name</Label>
                <Input id="chain-name" {...form.register("name")} />
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="business_problem">Business Problem</Label>
                <Textarea
                  id="business_problem"
                  rows={3}
                  {...form.register("business_problem")}
                />
                {form.formState.errors.business_problem && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.business_problem.message}
                  </p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="architecture_md">
                  Architecture (Markdown)
                </Label>
                <Textarea
                  id="architecture_md"
                  rows={4}
                  placeholder="Describe the chain architecture..."
                  {...form.register("architecture_md")}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="model_choices_rationale">
                  Model Choices Rationale
                </Label>
                <Textarea
                  id="model_choices_rationale"
                  rows={2}
                  {...form.register("model_choices_rationale")}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="total_cost_per_run">Cost per Run ($)</Label>
                  <Input
                    id="total_cost_per_run"
                    type="number"
                    step="0.0001"
                    min="0"
                    {...form.register("total_cost_per_run")}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="demo_url">Demo URL</Label>
                  <Input
                    id="demo_url"
                    placeholder="https://..."
                    {...form.register("demo_url")}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose
                  render={<Button variant="outline" type="button" />}
                >
                  Cancel
                </DialogClose>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Creating..." : "Create Chain"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {chains.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <Link2 className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No chains yet. Document your first prompt chain.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {chains.map((chain) => (
            <ChainCard key={chain.id} chain={chain} />
          ))}
        </div>
      )}
    </div>
  );
}

function ChainCard({ chain }: { chain: Tables<"prompt_chains"> }) {
  const models = extractModels(chain);

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm font-semibold leading-tight">
            {chain.name}
          </CardTitle>
          {chain.total_cost_per_run != null && (
            <Badge variant="outline" className="shrink-0 text-xs">
              ${Number(chain.total_cost_per_run).toFixed(4)}/run
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="line-clamp-3 text-xs text-muted-foreground">
          {chain.business_problem}
        </p>

        {models.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {models.map((model) => (
              <Badge key={model} variant="secondary" className="text-[10px]">
                {model}
              </Badge>
            ))}
          </div>
        )}

        {chain.model_choices_rationale && models.length === 0 && (
          <p className="text-xs text-muted-foreground">
            <span className="font-medium">Models:</span>{" "}
            {chain.model_choices_rationale}
          </p>
        )}

        {chain.demo_url && (
          <a
            href={chain.demo_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-david-red hover:underline"
          >
            <ExternalLink className="h-3 w-3" />
            View demo
          </a>
        )}
      </CardContent>
    </Card>
  );
}
