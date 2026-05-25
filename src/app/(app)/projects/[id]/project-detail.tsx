"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { toast } from "sonner";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { updateProject, deleteProject } from "@/lib/actions/projects";
import type { Tables } from "@/lib/supabase/types";

const projectSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  level_target: z.number().min(1).max(3),
  vercel_url: z.string().optional(),
  github_url: z.string().optional(),
  readme_url: z.string().optional(),
  has_auth: z.boolean(),
  table_count: z.number().min(0),
  has_rls: z.boolean(),
  has_api_integration: z.boolean(),
  has_ai_feature: z.boolean(),
  has_aws_infra: z.boolean(),
  is_client_facing: z.boolean(),
  notes: z.string().optional(),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

const CRITERIA = [
  { key: "has_auth" as const, label: "Authentication" },
  { key: "has_rls" as const, label: "Row Level Security" },
  { key: "has_api_integration" as const, label: "API Integration" },
  { key: "has_ai_feature" as const, label: "AI Feature" },
  { key: "has_aws_infra" as const, label: "AWS Infrastructure" },
  { key: "is_client_facing" as const, label: "Client-facing" },
];

export function ProjectDetail({ project }: { project: Tables<"projects"> }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project.name,
      description: project.description ?? "",
      level_target: project.level_target,
      vercel_url: project.vercel_url ?? "",
      github_url: project.github_url ?? "",
      readme_url: project.readme_url ?? "",
      has_auth: project.has_auth,
      table_count: project.table_count,
      has_rls: project.has_rls,
      has_api_integration: project.has_api_integration,
      has_ai_feature: project.has_ai_feature,
      has_aws_infra: project.has_aws_infra,
      is_client_facing: project.is_client_facing,
      notes: project.notes ?? "",
    },
  });

  function onSubmit(values: ProjectFormValues) {
    startTransition(async () => {
      try {
        const fd = new FormData();
        fd.set("name", values.name);
        fd.set("description", values.description ?? "");
        fd.set("level_target", String(values.level_target));
        fd.set("vercel_url", values.vercel_url ?? "");
        fd.set("github_url", values.github_url ?? "");
        fd.set("readme_url", values.readme_url ?? "");
        fd.set("has_auth", String(values.has_auth));
        fd.set("table_count", String(values.table_count));
        fd.set("has_rls", String(values.has_rls));
        fd.set("has_api_integration", String(values.has_api_integration));
        fd.set("has_ai_feature", String(values.has_ai_feature));
        fd.set("has_aws_infra", String(values.has_aws_infra));
        fd.set("is_client_facing", String(values.is_client_facing));
        fd.set("notes", values.notes ?? "");
        await updateProject(project.id, fd);
        toast.success("Project updated");
      } catch {
        toast.error("Failed to update project");
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteProject(project.id);
        toast.success("Project deleted");
        router.push("/projects");
      } catch {
        toast.error("Failed to delete project");
      }
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to projects
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold">{project.name}</h1>
          <LevelBadge level={project.level_target as 1 | 2 | 3} />
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...form.register("description")}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="level_target">Level Target</Label>
                <Input
                  id="level_target"
                  type="number"
                  min={1}
                  max={3}
                  {...form.register("level_target", { valueAsNumber: true })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="table_count">Table Count</Label>
                <Input
                  id="table_count"
                  type="number"
                  min={0}
                  {...form.register("table_count", { valueAsNumber: true })}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" {...form.register("notes")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Links</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="github_url">GitHub URL</Label>
              <Input id="github_url" {...form.register("github_url")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="vercel_url">Live URL</Label>
              <Input id="vercel_url" {...form.register("vercel_url")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="readme_url">README URL</Label>
              <Input id="readme_url" {...form.register("readme_url")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Project Criteria</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {CRITERIA.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center gap-2 text-sm"
                >
                  <Checkbox
                    checked={form.watch(key)}
                    onCheckedChange={(val: boolean) =>
                      form.setValue(key, val, { shouldDirty: true })
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save Changes"}
          </Button>

          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Project</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">
                Are you sure you want to delete &ldquo;{project.name}
                &rdquo;? This action cannot be undone.
              </p>
              <DialogFooter>
                <DialogClose
                  render={<Button variant="outline" type="button" />}
                >
                  Cancel
                </DialogClose>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isPending}
                >
                  {isPending ? "Deleting..." : "Delete"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </form>

      <Separator />

      <p className="text-xs text-muted-foreground">
        Created {new Date(project.created_at).toLocaleDateString()} &middot;
        Updated {new Date(project.updated_at).toLocaleDateString()}
      </p>
    </div>
  );
}
