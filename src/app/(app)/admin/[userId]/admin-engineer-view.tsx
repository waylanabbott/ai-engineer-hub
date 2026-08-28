"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Filter,
  Sparkles,
  Loader2,
} from "lucide-react";
import { adminApproveSubmission, adminRejectSubmission } from "@/lib/actions/admin";
import { toast } from "sonner";
import { LEVEL_TITLES } from "@/lib/utils/constants";
import type { Tables } from "@/lib/supabase/types";

type Requirement = Tables<"requirements">;
type Submission = Tables<"submissions">;

const TRACK_LABELS: Record<string, string> = {
  learn: "Learn",
  build: "Build",
  deliver: "Deliver",
  operate: "Operate",
};

type ViewFilter = "all" | "submitted" | "approved" | "in_progress" | "todo";

export function AdminEngineerView({
  engineer,
  requirements,
  submissions,
}: {
  engineer: Tables<"profiles">;
  requirements: Requirement[];
  submissions: Submission[];
}) {
  const [filter, setFilter] = useState<ViewFilter>("submitted");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectNotes, setRejectNotes] = useState("");
  const [isPending, startTransition] = useTransition();
  const [aiReviews, setAiReviews] = useState<
    Record<string, { score: number; verdict: string; summary: string; gaps: string[] }>
  >({});
  const [aiLoading, setAiLoading] = useState<string | null>(null);

  async function handleAiReview(req: typeof enriched[number]) {
    if (!req.submission) return;
    setAiLoading(req.id);
    try {
      const res = await fetch("/api/ai/review-submission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requirementTitle: req.title,
          requirementDescription: req.description ?? "",
          acceptanceCriteria: req.acceptance_criteria ?? "",
          proofNotes: req.submission.proof_notes,
          proofUrl: req.submission.proof_url,
        }),
      });
      if (!res.ok) throw new Error("AI review failed");
      const data = await res.json();
      setAiReviews((prev) => ({ ...prev, [req.id]: data }));
    } catch {
      toast.error("AI review failed");
    } finally {
      setAiLoading(null);
    }
  }

  const subMap = new Map(submissions.map((s) => [s.requirement_id, s]));

  const enriched = requirements.map((r) => ({
    ...r,
    submission: subMap.get(r.id) ?? null,
    status: subMap.get(r.id)?.status ?? "todo",
  }));

  const filtered =
    filter === "all"
      ? enriched
      : enriched.filter((r) => r.status === filter);

  const counts = {
    all: enriched.length,
    submitted: enriched.filter((r) => r.status === "submitted").length,
    approved: enriched.filter((r) => r.status === "approved").length,
    in_progress: enriched.filter((r) => r.status === "in_progress").length,
    todo: enriched.filter((r) => r.status === "todo").length,
  };

  const totalApproved = counts.approved;
  const pct =
    requirements.length > 0
      ? Math.round((totalApproved / requirements.length) * 100)
      : 0;

  function handleApprove(requirementId: string) {
    startTransition(async () => {
      try {
        await adminApproveSubmission(engineer.id, requirementId);
        toast.success("Approved");
      } catch {
        toast.error("Failed to approve");
      }
    });
  }

  function handleReject(requirementId: string) {
    if (!rejectNotes.trim()) {
      toast.error("Please add notes explaining what needs revision");
      return;
    }
    startTransition(async () => {
      try {
        await adminRejectSubmission(engineer.id, requirementId, rejectNotes);
        toast.success("Sent back for revision");
        setRejectingId(null);
        setRejectNotes("");
      } catch {
        toast.error("Failed to reject");
      }
    });
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to team
      </Link>

      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-david-red text-white text-lg font-bold shrink-0">
            {(engineer.display_name ?? engineer.email)?.[0]?.toUpperCase() ??
              "?"}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold tracking-tight">
              {engineer.display_name ?? engineer.email}
            </h1>
            <p className="text-sm text-muted-foreground">{engineer.email}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold tabular-nums">{pct}%</p>
            <p className="text-xs text-muted-foreground">
              {totalApproved}/{requirements.length} approved
            </p>
          </div>
        </div>
        <div className="mt-4 h-2.5 w-full rounded-full bg-muted/50 overflow-hidden">
          <div
            className="h-full rounded-full bg-primary animate-progress"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-4 flex gap-3">
          {([1, 2, 3] as const).map((level) => {
            const levelReqs = enriched.filter((r) => r.level === level);
            const levelDone = levelReqs.filter(
              (r) => r.status === "approved"
            ).length;
            return (
              <div
                key={level}
                className="flex-1 rounded-xl bg-muted/30 p-3 text-center"
              >
                <p className="text-xs text-muted-foreground">
                  {LEVEL_TITLES[level]?.short}
                </p>
                <p className="text-sm font-bold tabular-nums mt-0.5">
                  {levelDone}/{levelReqs.length}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        {(
          [
            ["submitted", "Needs Review"],
            ["all", "All"],
            ["in_progress", "In Progress"],
            ["approved", "Approved"],
            ["todo", "To Do"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key as ViewFilter)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              filter === key
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            {label}
            {counts[key as ViewFilter] > 0 && (
              <span className="ml-1 opacity-70">({counts[key as ViewFilter]})</span>
            )}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="glass-card rounded-2xl border-dashed p-12 text-center">
            <p className="text-sm text-muted-foreground">
              No requirements match this filter.
            </p>
          </div>
        ) : (
          filtered.map((req) => (
            <div
              key={req.id}
              className="glass-card rounded-xl p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-1">
                    <span>
                      {LEVEL_TITLES[req.level]?.short ?? `L${req.level}`}
                    </span>
                    <span className="opacity-40">/</span>
                    <span>{TRACK_LABELS[req.track] ?? req.track}</span>
                    <span className="opacity-40">/</span>
                    <span className="capitalize">
                      {req.category.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium">{req.title}</h3>
                    <LevelBadge level={req.level as 1 | 2 | 3} />
                  </div>
                  {req.description && (
                    <p className="text-xs text-muted-foreground/80 mt-1">
                      {req.description}
                    </p>
                  )}
                </div>
                <StatusBadge
                  status={
                    req.status as
                      | "todo"
                      | "in_progress"
                      | "submitted"
                      | "approved"
                      | "needs_revision"
                  }
                />
              </div>

              {/* Submission details */}
              {req.submission && (
                <div className="rounded-lg bg-muted/30 p-3 space-y-2">
                  {req.submission.proof_url && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        Proof:
                      </span>
                      <a
                        href={req.submission.proof_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-david-red hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        View proof
                      </a>
                    </div>
                  )}
                  {req.submission.proof_notes && (
                    <div className="text-xs text-muted-foreground space-y-3">
                      <span className="font-medium">Notes:</span>
                      {req.submission.proof_notes.split("\n\n").map((block: string, i: number) => (
                        <div key={i} className="rounded-md bg-muted/40 px-3 py-2 whitespace-pre-wrap">
                          {block.trim()}
                        </div>
                      ))}
                    </div>
                  )}
                  {req.submission.submitted_at && (
                    <p className="text-[10px] text-muted-foreground/60">
                      Submitted{" "}
                      {new Date(
                        req.submission.submitted_at
                      ).toLocaleDateString()}
                    </p>
                  )}
                  {req.submission.review_notes && (
                    <p className="text-xs text-status-submitted">
                      <span className="font-medium">Review note:</span>{" "}
                      {req.submission.review_notes}
                    </p>
                  )}
                </div>
              )}

              {/* AI Review */}
              {req.status === "submitted" && req.submission && (
                <div className="space-y-2">
                  {aiReviews[req.id] ? (
                    <div className={`rounded-lg p-3 text-xs space-y-1.5 ${
                      aiReviews[req.id].verdict === "approve"
                        ? "bg-status-approved/10 border border-status-approved/20"
                        : aiReviews[req.id].verdict === "reject"
                          ? "bg-destructive/10 border border-destructive/20"
                          : "bg-status-submitted/10 border border-status-submitted/20"
                    }`}>
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-david-red" />
                        <span className="font-medium">
                          AI: {aiReviews[req.id].score}/10 — {aiReviews[req.id].verdict.replace("_", " ")}
                        </span>
                      </div>
                      <p className="text-muted-foreground">{aiReviews[req.id].summary}</p>
                      {aiReviews[req.id].gaps.length > 0 && (
                        <ul className="text-muted-foreground/80 space-y-0.5 pl-4">
                          {aiReviews[req.id].gaps.map((g, i) => (
                            <li key={i} className="list-disc">{g}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAiReview(req)}
                      disabled={aiLoading === req.id}
                      className="gap-1.5 text-xs"
                    >
                      {aiLoading === req.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {aiLoading === req.id ? "Reviewing..." : "AI Review"}
                    </Button>
                  )}
                </div>
              )}

              {/* Approve/Reject buttons for submitted items */}
              {req.status === "submitted" && (
                <div className="space-y-3">
                  {rejectingId === req.id ? (
                    <div className="space-y-2">
                      <Textarea
                        placeholder="What needs to be fixed..."
                        value={rejectNotes}
                        onChange={(e) => setRejectNotes(e.target.value)}
                        rows={2}
                        className="text-sm"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReject(req.id)}
                          disabled={isPending}
                          className="text-xs"
                        >
                          Send back
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setRejectingId(null);
                            setRejectNotes("");
                          }}
                          className="text-xs"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(req.id)}
                        disabled={isPending}
                        className="gap-1.5 text-xs bg-status-approved hover:bg-status-approved/90 text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setRejectingId(req.id)}
                        disabled={isPending}
                        className="gap-1.5 text-xs"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Needs revision
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
