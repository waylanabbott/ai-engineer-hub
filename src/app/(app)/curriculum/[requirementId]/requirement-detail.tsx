"use client";

import { useTransition } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { ProofUploader } from "@/components/curriculum/ProofUploader";
import { CourseViewer } from "@/components/curriculum/CourseViewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  Circle,
  Clock,
  Send,
} from "lucide-react";
import { updateSubmissionStatus } from "@/lib/actions/curriculum";
import { toast } from "sonner";
import type { Tables } from "@/lib/supabase/types";
import { LEVEL_TITLES } from "@/lib/utils/constants";

const TRACK_LABEL: Record<string, string> = {
  learn: "Learn",
  build: "Build",
  deliver: "Deliver",
  operate: "Operate",
};

const STATUS_STEPS = [
  { key: "todo", label: "To Do", icon: Circle },
  { key: "in_progress", label: "In Progress", icon: Clock },
  { key: "submitted", label: "Submitted", icon: Send },
  { key: "approved", label: "Approved", icon: CheckCircle2 },
] as const;

export function RequirementDetail({
  requirement,
  submission,
}: {
  requirement: Tables<"requirements">;
  submission: Tables<"submissions"> | null;
}) {
  const [isPending, startTransition] = useTransition();
  const currentStatus = submission?.status ?? "todo";
  const currentIdx = STATUS_STEPS.findIndex((s) => s.key === currentStatus);
  const hasExternalUrl =
    requirement.source_url && !requirement.source_url.startsWith("/");

  const isLocked =
    currentStatus === "submitted" ||
    currentStatus === "approved" ||
    currentStatus === "needs_revision";

  function handleStatusChange(status: string) {
    if (isLocked) return;
    startTransition(async () => {
      try {
        await updateSubmissionStatus(requirement.id, status);
        toast.success(`Status updated to ${status.replace("_", " ")}`);
      } catch {
        toast.error("Failed to update status");
      }
    });
  }

  function handleOpenCourse() {
    if (currentStatus === "todo") {
      handleStatusChange("in_progress");
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-12">
      <Link
        href="/curriculum"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to curriculum
      </Link>

      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>
                {LEVEL_TITLES[requirement.level]?.full ??
                  `Level ${requirement.level}`}
              </span>
              <span className="opacity-40">/</span>
              <span>
                {TRACK_LABEL[requirement.track] ?? requirement.track}
              </span>
              <span className="opacity-40">/</span>
              <span className="capitalize">
                {requirement.category.replace(/_/g, " ")}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold tracking-tight">
                {requirement.title}
              </h1>
              <LevelBadge level={requirement.level as 1 | 2 | 3} />
            </div>
          </div>
          <StatusBadge status={currentStatus as "todo"} />
        </div>

        {requirement.source_url && (
          <div>
            {requirement.source_url.startsWith("/") ? (
              <Link href={requirement.source_url} onClick={handleOpenCourse}>
                <Button variant="outline" size="sm" className="gap-2">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Go to{" "}
                  {requirement.source_url
                    .replace("/", "")
                    .replace(/\/.*/, "")}
                </Button>
              </Link>
            ) : (
              <CourseViewer
                url={requirement.source_url}
                title={requirement.title}
                onOpen={handleOpenCourse}
              />
            )}
          </div>
        )}
      </div>

      {/* Course content panel (shown inline when viewer is open) */}

      {requirement.description && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {requirement.description}
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            Acceptance Criteria
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {requirement.acceptance_criteria.split("\n").map((criteria, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-muted-foreground"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/40" />
                <span>{criteria}</span>
              </li>
            ))}
          </ul>
          {requirement.target_count && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-muted px-3 py-1.5 text-sm">
              <span className="font-medium">Target:</span>
              <span className="text-muted-foreground">
                {requirement.target_count} items
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-1">
            {STATUS_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = step.key === currentStatus;
              const isPast = idx < currentIdx;
              const isFuture = idx > currentIdx;
              const isClickable =
                !isLocked &&
                (step.key === "todo" || step.key === "in_progress");

              return (
                <div key={step.key} className="flex items-center flex-1">
                  {isClickable ? (
                    <button
                      onClick={() => handleStatusChange(step.key)}
                      disabled={isPending}
                      className={`flex flex-col items-center gap-1.5 w-full rounded-lg py-3 px-1 transition-all text-center ${
                        isActive
                          ? "bg-primary/10 ring-1 ring-primary/20"
                          : "hover:bg-muted cursor-pointer"
                      } ${isPending ? "opacity-50" : ""}`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          isActive
                            ? "text-primary"
                            : isPast
                              ? "text-status-approved"
                              : "text-muted-foreground/40"
                        }`}
                      />
                      <span
                        className={`text-[11px] leading-tight ${
                          isActive
                            ? "font-medium text-primary"
                            : isFuture
                              ? "text-muted-foreground/50"
                              : "text-muted-foreground"
                        }`}
                      >
                        {step.label}
                      </span>
                    </button>
                  ) : (
                    <div
                      className={`flex flex-col items-center gap-1.5 w-full rounded-lg py-3 px-1 text-center ${
                        isActive
                          ? "bg-primary/10 ring-1 ring-primary/20"
                          : ""
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          isActive
                            ? "text-primary"
                            : isPast
                              ? "text-status-approved"
                              : "text-muted-foreground/40"
                        }`}
                      />
                      <span
                        className={`text-[11px] leading-tight ${
                          isActive
                            ? "font-medium text-primary"
                            : isFuture
                              ? "text-muted-foreground/50"
                              : "text-muted-foreground"
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  )}
                  {idx < STATUS_STEPS.length - 1 && (
                    <div
                      className={`h-px w-4 shrink-0 ${
                        idx < currentIdx ? "bg-status-approved" : "bg-border"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            Proof Submission
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ProofUploader
            requirementId={requirement.id}
            proofType={requirement.proof_type}
            currentProofUrl={submission?.proof_url}
            currentProofNotes={submission?.proof_notes}
            currentStatus={currentStatus}
          />
        </CardContent>
      </Card>
    </div>
  );
}
