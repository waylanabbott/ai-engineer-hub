"use client";

import { useState, useMemo, useTransition } from "react";
import { toast } from "sonner";
import { Plus, ExternalLink, FileText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LevelBadge } from "@/components/shared/LevelBadge";
import type { Tables } from "@/lib/supabase/types";
import { createDoc, deleteDoc } from "@/lib/actions/docs";

const docTypes = [
  "runbook",
  "sop",
  "architecture",
  "postmortem",
  "guide",
  "template",
  "other",
] as const;

const docTypeLabels: Record<string, string> = {
  runbook: "Runbook",
  sop: "SOP",
  architecture: "Architecture",
  postmortem: "Postmortem",
  guide: "Guide",
  template: "Template",
  other: "Other",
};

const docTypeColors: Record<string, string> = {
  runbook: "bg-primary/10 text-primary border-primary/20",
  sop: "bg-muted text-muted-foreground border-border",
  architecture: "bg-status-submitted/10 text-status-submitted border-status-submitted/20",
  postmortem: "bg-status-needs-revision/10 text-status-needs-revision border-status-needs-revision/20",
  guide: "bg-status-approved/10 text-status-approved border-status-approved/20",
  template: "bg-status-todo/10 text-status-todo border-status-todo/20",
  other: "bg-muted text-muted-foreground border-muted",
};

export function DocsClient({ docs }: { docs: Tables<"internal_docs">[] }) {
  const [open, setOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    return docs.filter((doc) => {
      if (typeFilter !== "all" && doc.doc_type !== typeFilter) return false;
      if (levelFilter !== "all" && doc.level_target !== Number(levelFilter))
        return false;
      return true;
    });
  }, [docs, typeFilter, levelFilter]);

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        await createDoc(formData);
        setOpen(false);
        toast.success("Doc added");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to add doc");
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Remove this doc?")) return;
    startTransition(async () => {
      try {
        await deleteDoc(id);
        toast.success("Doc removed");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to remove doc"
        );
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Internal Docs</h1>
          <p className="text-sm text-muted-foreground">
            {docs.length} document{docs.length !== 1 ? "s" : ""} tracked
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Doc
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Document</DialogTitle>
            </DialogHeader>
            <form action={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doc_type">Type</Label>
                <Select name="doc_type">
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {docTypes.map((t) => (
                      <SelectItem key={t} value={t}>
                        {docTypeLabels[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="url">URL</Label>
                <Input
                  id="url"
                  name="url"
                  type="url"
                  required
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="level_target">Level Target</Label>
                <Select name="level_target">
                  <SelectTrigger>
                    <SelectValue placeholder="Any level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Level 1</SelectItem>
                    <SelectItem value="2">Level 2</SelectItem>
                    <SelectItem value="3">Level 3</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Adding..." : "Add Document"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Label className="text-xs text-muted-foreground">Type:</Label>
          <Select value={typeFilter} onValueChange={(v) => v && setTypeFilter(v)}>
            <SelectTrigger className="w-36 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {docTypes.map((t) => (
                <SelectItem key={t} value={t}>
                  {docTypeLabels[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-xs text-muted-foreground">Level:</Label>
          <Select value={levelFilter} onValueChange={(v) => v && setLevelFilter(v)}>
            <SelectTrigger className="w-28 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All levels</SelectItem>
              <SelectItem value="1">L1</SelectItem>
              <SelectItem value="2">L2</SelectItem>
              <SelectItem value="3">L3</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <span className="text-xs text-muted-foreground ml-auto">
          Showing {filtered.length} of {docs.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground">
            {docs.length === 0
              ? "No docs yet. Add your first one above."
              : "No docs match your filters."}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((doc) => (
            <Card
              key={doc.id}
              className="transition-colors hover:bg-muted/50"
            >
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <div>
                    <p className="font-medium text-sm">{doc.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {doc.doc_type && (
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            docTypeColors[doc.doc_type] ?? docTypeColors.other
                          }`}
                        >
                          {docTypeLabels[doc.doc_type] ?? doc.doc_type}
                        </Badge>
                      )}
                      {doc.level_target && (
                        <LevelBadge
                          level={doc.level_target as 1 | 2 | 3}
                        />
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(doc.id)}
                    disabled={isPending}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
