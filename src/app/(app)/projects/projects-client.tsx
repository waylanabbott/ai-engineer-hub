"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { toast } from "sonner";
import {
  Plus,
  ExternalLink,
  GitBranch,
  Shield,
  Database,
  Lock,
  Plug,
  Brain,
  Cloud,
  Users,
  Star,
} from "lucide-react";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { createProject } from "@/lib/actions/projects";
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
  { key: "has_auth" as const, label: "Auth", icon: Shield },
  { key: "has_rls" as const, label: "RLS", icon: Lock },
  { key: "has_api_integration" as const, label: "API Integration", icon: Plug },
  { key: "has_ai_feature" as const, label: "AI Feature", icon: Brain },
  { key: "has_aws_infra" as const, label: "AWS Infra", icon: Cloud },
  { key: "is_client_facing" as const, label: "Client-facing", icon: Users },
];

type GitHubRepo = {
  id: string;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  pushed_at: string | null;
  ai_summary: string | null;
  ai_technologies: string[];
};

export function ProjectsClient({
  projects,
  githubRepos = [],
}: {
  projects: Tables<"projects">[];
  githubRepos?: GitHubRepo[];
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      description: "",
      level_target: 1,
      vercel_url: "",
      github_url: "",
      readme_url: "",
      has_auth: false,
      table_count: 0,
      has_rls: false,
      has_api_integration: false,
      has_ai_feature: false,
      has_aws_infra: false,
      is_client_facing: false,
      notes: "",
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
        await createProject(fd);
        toast.success("Project created");
        setOpen(false);
        form.reset();
      } catch {
        toast.error("Failed to create project");
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-sm text-muted-foreground">
            {projects.length} project{projects.length !== 1 ? "s" : ""} tracked
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Add Project
              </Button>
            }
          />
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>New Project</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid gap-4"
            >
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
                <Label htmlFor="github_url">GitHub URL</Label>
                <Input id="github_url" {...form.register("github_url")} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="vercel_url">Live URL</Label>
                <Input id="vercel_url" {...form.register("vercel_url")} />
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                {CRITERIA.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 text-sm"
                  >
                    <Checkbox
                      checked={form.watch(key)}
                      onCheckedChange={(val: boolean) =>
                        form.setValue(key, val)
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
              <DialogFooter>
                <DialogClose
                  render={<Button variant="outline" type="button" />}
                >
                  Cancel
                </DialogClose>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Creating..." : "Create Project"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="manual">
        <TabsList>
          <TabsTrigger value="manual">Manual ({projects.length})</TabsTrigger>
          {githubRepos.length > 0 && (
            <TabsTrigger value="github">
              <GitHubIcon className="mr-1.5 h-3.5 w-3.5" />
              GitHub ({githubRepos.length})
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="manual" className="mt-4">
          {projects.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center">
              <p className="text-sm text-muted-foreground">
                No projects yet. Add your first project to start tracking.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </TabsContent>

        {githubRepos.length > 0 && (
          <TabsContent value="github" className="mt-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {githubRepos.map((repo) => (
                <GitHubRepoCard key={repo.id} repo={repo} />
              ))}
            </div>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

function GitHubRepoCard({ repo }: { repo: GitHubRepo }) {
  return (
    <a href={repo.html_url} target="_blank" rel="noopener noreferrer">
      <Card className="h-full transition-colors hover:bg-accent/50">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-sm font-semibold leading-tight flex items-center gap-2">
              <GitHubIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              {repo.name}
            </CardTitle>
            {repo.language && (
              <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {repo.language}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2">
            {repo.ai_summary || repo.description || "No description"}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            {repo.homepage && (
              <span className="inline-flex items-center gap-1 text-xs text-david-red">
                <ExternalLink className="h-3 w-3" />
                Live
              </span>
            )}
            {repo.stargazers_count > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="h-3 w-3" />
                {repo.stargazers_count}
              </span>
            )}
            {repo.pushed_at && (
              <span className="text-xs text-muted-foreground">
                Updated {new Date(repo.pushed_at).toLocaleDateString()}
              </span>
            )}
          </div>
          {repo.ai_technologies.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {repo.ai_technologies.slice(0, 6).map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center rounded-md bg-david-red/10 px-1.5 py-0.5 text-[10px] font-medium text-david-red"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
          {repo.topics.length > 0 && repo.ai_technologies.length === 0 && (
            <div className="flex flex-wrap gap-1.5">
              {repo.topics.slice(0, 6).map((topic) => (
                <span
                  key={topic}
                  className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                >
                  {topic}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </a>
  );
}

function ProjectCard({ project }: { project: Tables<"projects"> }) {
  const activeCriteria = CRITERIA.filter(({ key }) => project[key]);

  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="h-full transition-colors hover:bg-accent/50">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-sm font-semibold leading-tight">
              {project.name}
            </CardTitle>
            <LevelBadge level={project.level_target as 1 | 2 | 3} />
          </div>
          {project.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">
              {project.description}
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            {project.vercel_url && (
              <span className="inline-flex items-center gap-1 text-xs text-david-red">
                <ExternalLink className="h-3 w-3" />
                Live
              </span>
            )}
            {project.github_url && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <GitBranch className="h-3 w-3" />
                Repo
              </span>
            )}
            {project.table_count > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Database className="h-3 w-3" />
                {project.table_count} tables
              </span>
            )}
          </div>

          {activeCriteria.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {activeCriteria.map(({ key, label, icon: Icon }) => (
                <span
                  key={key}
                  className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                >
                  <Icon className="h-2.5 w-2.5" />
                  {label}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
