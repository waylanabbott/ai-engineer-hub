"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  createRequirement,
  updateRequirement,
  deleteRequirement,
} from "@/lib/actions/admin-requirements";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Loader2,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { LEVEL_TITLES, TRACK_COLORS } from "@/lib/utils/constants";
import type { Tables } from "@/lib/supabase/types";

type Requirement = Tables<"requirements">;

const TRACKS = ["learn", "build", "deliver", "operate"] as const;
const PROOF_TYPES = ["certificate", "url", "file", "count", "text"] as const;

const TRACK_LABELS: Record<string, string> = {
  learn: "Learn",
  build: "Build",
  deliver: "Deliver",
  operate: "Operate",
};

const TRACK_DOT_COLORS: Record<string, string> = {
  learn: "bg-track-learn",
  build: "bg-track-build",
  deliver: "bg-track-deliver",
  operate: "bg-track-operate",
};

type FormState = {
  id: string;
  title: string;
  level: number;
  track: string;
  category: string;
  description: string;
  source_url: string;
  proof_type: string;
  acceptance_criteria: string;
  target_count: string;
  display_order: string;
};

const emptyForm: FormState = {
  id: "",
  title: "",
  level: 1,
  track: "learn",
  category: "",
  description: "",
  source_url: "",
  proof_type: "certificate",
  acceptance_criteria: "",
  target_count: "",
  display_order: "0",
};

function RequirementForm({
  initial,
  isNew,
  onClose,
}: {
  initial: FormState;
  isNew: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState(initial);
  const [pending, startTransition] = useTransition();

  function handleSubmit() {
    if (!form.title || !form.category || !form.acceptance_criteria) {
      toast.error("Title, category, and acceptance criteria are required");
      return;
    }
    if (isNew && !form.id) {
      toast.error("ID is required for new requirements");
      return;
    }

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.set(k, String(v)));

    startTransition(async () => {
      try {
        if (isNew) {
          await createRequirement(fd);
          toast.success("Requirement created");
        } else {
          await updateRequirement(initial.id, fd);
          toast.success("Requirement updated");
        }
        onClose();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }

  return (
    <div className="space-y-4 p-4 border rounded-xl bg-card">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">
          {isNew ? "New Requirement" : "Edit Requirement"}
        </h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {isNew && (
          <div className="space-y-1">
            <Label className="text-xs">ID (slug)</Label>
            <Input
              value={form.id}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
              placeholder="l1-category-slug"
              className="text-sm"
            />
          </div>
        )}
        <div className="space-y-1">
          <Label className="text-xs">Title</Label>
          <Input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Requirement title"
            className="text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Level</Label>
          <select
            value={form.level}
            onChange={(e) => setForm({ ...form, level: Number(e.target.value) })}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          >
            {[1, 2, 3, 4, 5, 6].map((l) => (
              <option key={l} value={l}>
                Level {l} — {LEVEL_TITLES[l]?.short ?? `Level ${l}`}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Track</Label>
          <select
            value={form.track}
            onChange={(e) => setForm({ ...form, track: e.target.value })}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          >
            {TRACKS.map((t) => (
              <option key={t} value={t}>
                {TRACK_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Category</Label>
          <Input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="e.g. anthropic_academy"
            className="text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Proof Type</Label>
          <select
            value={form.proof_type}
            onChange={(e) => setForm({ ...form, proof_type: e.target.value })}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          >
            {PROOF_TYPES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Display Order</Label>
          <Input
            type="number"
            value={form.display_order}
            onChange={(e) => setForm({ ...form, display_order: e.target.value })}
            className="text-sm"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Target Count (optional)</Label>
          <Input
            type="number"
            value={form.target_count}
            onChange={(e) => setForm({ ...form, target_count: e.target.value })}
            placeholder="e.g. 5"
            className="text-sm"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Source URL (optional)</Label>
        <Input
          value={form.source_url}
          onChange={(e) => setForm({ ...form, source_url: e.target.value })}
          placeholder="https://..."
          className="text-sm"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Description (optional)</Label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Brief description..."
          className="w-full rounded-md border bg-background px-3 py-2 text-sm min-h-[60px] resize-y"
        />
      </div>

      <div className="space-y-1">
        <Label className="text-xs">Acceptance Criteria</Label>
        <textarea
          value={form.acceptance_criteria}
          onChange={(e) =>
            setForm({ ...form, acceptance_criteria: e.target.value })
          }
          placeholder="What constitutes completion..."
          className="w-full rounded-md border bg-background px-3 py-2 text-sm min-h-[60px] resize-y"
        />
      </div>

      <div className="flex gap-2">
        <Button onClick={handleSubmit} disabled={pending} size="sm">
          {pending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          {isNew ? "Create" : "Save Changes"}
        </Button>
        <Button onClick={onClose} variant="outline" size="sm">
          Cancel
        </Button>
      </div>
    </div>
  );
}

export function AdminCurriculumClient({
  requirements,
}: {
  requirements: Requirement[];
}) {
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState<number | null>(null);
  const [filterTrack, setFilterTrack] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, startDeleteTransition] = useTransition();
  const [collapsedLevels, setCollapsedLevels] = useState<Set<number>>(
    new Set()
  );

  const filtered = requirements.filter((r) => {
    if (filterLevel && r.level !== filterLevel) return false;
    if (filterTrack && r.track !== filterTrack) return false;
    if (
      search &&
      !r.title.toLowerCase().includes(search.toLowerCase()) &&
      !r.category.toLowerCase().includes(search.toLowerCase()) &&
      !r.id.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const groupedByLevel = filtered.reduce(
    (acc, r) => {
      if (!acc[r.level]) acc[r.level] = [];
      acc[r.level].push(r);
      return acc;
    },
    {} as Record<number, Requirement[]>
  );

  const sortedLevels = Object.keys(groupedByLevel)
    .map(Number)
    .sort((a, b) => a - b);

  function toggleLevel(level: number) {
    setCollapsedLevels((prev) => {
      const next = new Set(prev);
      if (next.has(level)) next.delete(level);
      else next.add(level);
      return next;
    });
  }

  function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This also removes all submissions for it.`))
      return;

    startDeleteTransition(async () => {
      try {
        await deleteRequirement(id);
        toast.success("Requirement deleted");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to delete");
      }
    });
  }

  function reqToForm(r: Requirement): FormState {
    return {
      id: r.id,
      title: r.title,
      level: r.level,
      track: r.track,
      category: r.category,
      description: r.description ?? "",
      source_url: r.source_url ?? "",
      proof_type: r.proof_type,
      acceptance_criteria: r.acceptance_criteria,
      target_count: r.target_count?.toString() ?? "",
      display_order: r.display_order.toString(),
    };
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Requirements</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {requirements.length} total requirements across all levels
          </p>
        </div>
        <Button onClick={() => setCreating(true)} size="sm" disabled={creating}>
          <Plus className="mr-2 h-4 w-4" />
          Add Requirement
        </Button>
      </div>

      {creating && (
        <RequirementForm
          initial={emptyForm}
          isNew
          onClose={() => setCreating(false)}
        />
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search requirements..."
            className="pl-9 text-sm"
          />
        </div>
        <div className="flex gap-1.5">
          {[1, 2, 3].map((l) => (
            <button
              key={l}
              onClick={() => setFilterLevel(filterLevel === l ? null : l)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium border transition-all",
                filterLevel === l
                  ? "bg-foreground text-background border-foreground"
                  : "border-border hover:border-foreground/30"
              )}
            >
              L{l}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {TRACKS.map((t) => (
            <button
              key={t}
              onClick={() => setFilterTrack(filterTrack === t ? null : t)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-all",
                filterTrack === t
                  ? "bg-foreground text-background border-foreground"
                  : "border-border hover:border-foreground/30"
              )}
            >
              <span
                className={cn("h-2 w-2 rounded-full", TRACK_DOT_COLORS[t])}
              />
              {TRACK_LABELS[t]}
            </button>
          ))}
        </div>
        {(filterLevel || filterTrack || search) && (
          <button
            onClick={() => {
              setFilterLevel(null);
              setFilterTrack(null);
              setSearch("");
            }}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Requirements grouped by level */}
      <div className="space-y-4">
        {sortedLevels.map((level) => {
          const reqs = groupedByLevel[level];
          const isCollapsed = collapsedLevels.has(level);
          const levelTitle = LEVEL_TITLES[level]?.full ?? `Level ${level}`;

          return (
            <Card key={level}>
              <button
                onClick={() => toggleLevel(level)}
                className="flex w-full items-center justify-between p-4 text-left hover:bg-muted/30 transition-colors rounded-t-xl"
              >
                <div className="flex items-center gap-3">
                  {isCollapsed ? (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                  <h2 className="text-sm font-semibold">
                    Level {level} — {levelTitle}
                  </h2>
                  <span className="text-xs text-muted-foreground rounded-full bg-muted px-2 py-0.5">
                    {reqs.length}
                  </span>
                </div>
              </button>

              {!isCollapsed && (
                <CardContent className="pt-0 pb-2 px-2">
                  <div className="divide-y">
                    {reqs.map((req) =>
                      editing === req.id ? (
                        <div key={req.id} className="py-2 px-2">
                          <RequirementForm
                            initial={reqToForm(req)}
                            isNew={false}
                            onClose={() => setEditing(null)}
                          />
                        </div>
                      ) : (
                        <div
                          key={req.id}
                          className="group flex items-center gap-3 py-2.5 px-3 hover:bg-muted/30 rounded-lg transition-colors"
                        >
                          <div
                            className={cn(
                              "h-8 w-1 rounded-full shrink-0",
                              TRACK_COLORS[
                                req.track as keyof typeof TRACK_COLORS
                              ] ?? "bg-gray-300"
                            )}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium truncate">
                                {req.title}
                              </p>
                              <span className="text-[10px] text-muted-foreground bg-muted rounded px-1.5 py-0.5 shrink-0">
                                {req.category}
                              </span>
                            </div>
                            <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                              {req.proof_type} · {req.acceptance_criteria}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <button
                              onClick={() => setEditing(req.id)}
                              className="rounded p-1.5 hover:bg-muted"
                              title="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                            <button
                              onClick={() => handleDelete(req.id, req.title)}
                              disabled={deleting}
                              className="rounded p-1.5 hover:bg-red-50 dark:hover:bg-red-950/30"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-red-500" />
                            </button>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}

        {sortedLevels.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No requirements match your filters.
          </div>
        )}
      </div>
    </div>
  );
}
