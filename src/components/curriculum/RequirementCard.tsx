"use client";

import Link from "next/link";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { Button } from "@/components/ui/button";
import { ExternalLink, CheckCircle2, ChevronRight } from "lucide-react";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { quickMarkComplete } from "@/lib/actions/curriculum";
import { TRACK_BORDER_COLORS, TRACK_LABELS, LEVEL_TITLES } from "@/lib/utils/constants";
import { cn } from "@/lib/utils";
import { useTransition } from "react";

export type GitHubMatchInfo = {
  confidence: number;
  reasoning: string | null;
  status: string;
  repo_name: string;
  repo_full_name: string;
  repo_url: string;
} | null;

export type RequirementWithStatus = {
  id: string;
  level: number;
  track: string;
  category: string;
  title: string;
  description: string | null;
  source_url: string | null;
  proof_type: string;
  acceptance_criteria: string;
  target_count: number | null;
  display_order: number;
  status: string;
  githubMatch?: GitHubMatchInfo;
};

export function RequirementCard({ req }: { req: RequirementWithStatus }) {
  const [isPending, startTransition] = useTransition();
  const borderColor =
    TRACK_BORDER_COLORS[req.track as keyof typeof TRACK_BORDER_COLORS] ||
    "border-border";

  function handleQuickComplete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    startTransition(() => quickMarkComplete(req.id));
  }

  return (
    <Link
      href={`/curriculum/${req.id}`}
      className={cn(
        "glass-card group block rounded-xl p-4 transition-all hover:shadow-lg hover:shadow-black/5 hover:-translate-y-px border-l-4",
        borderColor,
        req.status === "approved" && "opacity-75"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-1.5">
            <span>{LEVEL_TITLES[req.level]?.short ?? `L${req.level}`}</span>
            <span className="opacity-40">/</span>
            <span>{TRACK_LABELS[req.track] ?? req.track}</span>
            <span className="opacity-40">/</span>
            <span className="capitalize">{req.category.replace(/_/g, " ")}</span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-medium leading-snug">{req.title}</h3>
            {req.status === "approved" && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-status-approved" />
            )}
            <LevelBadge level={req.level as 1 | 2 | 3} />
          </div>
          {req.description && (
            <p className="text-xs text-muted-foreground/80 line-clamp-2 leading-relaxed mt-1">
              {req.description}
            </p>
          )}
          {req.githubMatch && req.status !== "approved" && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <a
                      href={req.githubMatch.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-green-500/10 px-2 py-1 text-[11px] font-medium text-green-600 hover:bg-green-500/20 transition-colors"
                    />
                  }
                >
                  <GitHubIcon className="h-3 w-3" />
                  Matched: {req.githubMatch.repo_name}
                  <span className="opacity-60">
                    ({Math.round(req.githubMatch.confidence * 100)}%)
                  </span>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-xs">
                  <p className="text-xs">{req.githubMatch.reasoning}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0 pt-4">
          {req.source_url && !req.source_url.startsWith("/") && (
            <a
              href={req.source_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary hover:bg-primary/20 transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
              Open
            </a>
          )}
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
      </div>
      <div className="mt-3 flex items-center justify-between">
        {req.status !== "approved" ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleQuickComplete}
            disabled={isPending}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-green-600 dark:hover:text-green-400"
          >
            <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
            {isPending ? "Saving..." : "Mark complete"}
          </Button>
        ) : (
          <span />
        )}
        <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
      </div>
    </Link>
  );
}
