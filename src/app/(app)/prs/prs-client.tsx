"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Plus,
  ExternalLink,
  GitPullRequest,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Tables } from "@/lib/supabase/types";
import { createPR, deletePR } from "@/lib/actions/prs";

const TARGET = 20;

export function PRsClient({ prs }: { prs: Tables<"open_claw_prs">[] }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const mergedCount = prs.filter((pr) => pr.merged_at).length;

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        await createPR(formData);
        setOpen(false);
        toast.success("PR added");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to add PR");
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Remove this PR?")) return;
    startTransition(async () => {
      try {
        await deletePR(id);
        toast.success("PR removed");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to remove PR"
        );
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Open Claw PRs</h1>
          <p className="text-sm text-muted-foreground">
            Open-source contributions tracked
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add PR
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add PR</DialogTitle>
            </DialogHeader>
            <form action={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pr_url">PR URL</Label>
                <Input
                  id="pr_url"
                  name="pr_url"
                  type="url"
                  required
                  placeholder="https://github.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="repo">Repository</Label>
                <Input
                  id="repo"
                  name="repo"
                  placeholder="org/repo"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" placeholder="PR title" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  rows={3}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="merged_at">Merged Date</Label>
                <Input id="merged_at" name="merged_at" type="date" />
              </div>
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Adding..." : "Add PR"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Merged PRs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <GitPullRequest className="h-8 w-8 text-status-approved" />
            <div className="flex-1">
              <div className="text-3xl font-bold">
                {mergedCount} / {TARGET}
              </div>
              <Progress
                value={(mergedCount / TARGET) * 100}
                className="mt-2"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {prs.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No PRs tracked yet. Add your first one above.
          </p>
        </div>
      ) : (
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Repo</TableHead>
                <TableHead className="hidden sm:table-cell">Title</TableHead>
                <TableHead>PR Link</TableHead>
                <TableHead className="hidden sm:table-cell">Merged</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {prs.map((pr) => (
                <TableRow key={pr.id}>
                  <TableCell>
                    <div className="font-medium">{pr.repo ?? "-"}</div>
                    <div className="text-xs text-muted-foreground sm:hidden">
                      {pr.title ?? ""}
                      {pr.merged_at && (
                        <> &middot; {new Date(pr.merged_at).toLocaleDateString()}</>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{pr.title ?? "-"}</TableCell>
                  <TableCell>
                    <a
                      href={pr.pr_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-david-red hover:underline"
                    >
                      View
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {pr.merged_at
                      ? new Date(pr.merged_at).toLocaleDateString()
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(pr.id)}
                      disabled={isPending}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
