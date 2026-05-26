"use client";

import { useTransition } from "react";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { ArrowRight, Send, Clock } from "lucide-react";
import { adminUpdateEngineerLevel } from "@/lib/actions/admin";
import { LEVEL_TITLES } from "@/lib/utils/constants";
import { toast } from "sonner";
import type { Tables } from "@/lib/supabase/types";

export function EngineerCard({
  engineer,
  approved,
  pending,
  inProgress,
  totalReqs,
}: {
  engineer: Tables<"profiles">;
  approved: number;
  pending: number;
  inProgress: number;
  totalReqs: number;
}) {
  const [isPending, startTransition] = useTransition();
  const pct = totalReqs > 0 ? Math.round((approved / totalReqs) * 100) : 0;
  const currentLevel = engineer.current_level;
  const currentTitle = LEVEL_TITLES[currentLevel];
  const nextLevel = currentLevel + 1;
  const nextTitle = LEVEL_TITLES[nextLevel];

  function handleLevelChange(value: string | null) {
    if (!value) return;
    startTransition(async () => {
      try {
        await adminUpdateEngineerLevel(engineer.id, parseInt(value));
        toast.success("Level updated");
      } catch {
        toast.error("Failed to update level");
      }
    });
  }

  return (
    <div className="glass-card group flex items-center gap-4 rounded-2xl p-5 transition-all hover:shadow-lg hover:shadow-black/5">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-david-red text-white text-sm font-bold shrink-0">
        {(engineer.display_name ?? engineer.email)?.[0]?.toUpperCase() ?? "?"}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">
          {engineer.display_name ?? engineer.email}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <Select
            defaultValue={String(currentLevel)}
            onValueChange={handleLevelChange}
            disabled={isPending}
          >
            <SelectTrigger className="h-6 w-auto gap-1.5 border-none bg-transparent px-0 text-xs font-medium text-foreground shadow-none hover:bg-muted/50 rounded-md [&>svg]:h-3 [&>svg]:w-3">
              <span>{currentTitle?.full ?? `Level ${currentLevel}`}</span>
            </SelectTrigger>
            <SelectContent>
              {Object.entries(LEVEL_TITLES).map(([level, title]) => (
                <SelectItem key={level} value={level}>
                  {title.full}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          {nextTitle
            ? `Working toward ${nextTitle.full}`
            : "All levels completed"}
        </p>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        {pending > 0 && (
          <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 dark:bg-amber-950/50">
            <Send className="h-3 w-3 text-amber-600 dark:text-amber-400" />
            <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
              {pending} to review
            </span>
          </div>
        )}
        {inProgress > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {inProgress} active
          </div>
        )}
        <div className="text-right">
          <p className="text-sm font-bold tabular-nums">{pct}%</p>
          <p className="text-[10px] text-muted-foreground">
            {approved}/{totalReqs}
          </p>
        </div>
        <div className="w-24 h-2 rounded-full bg-muted/50 overflow-hidden hidden sm:block">
          <div
            className="h-full rounded-full bg-david-red transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <Link href={`/admin/${engineer.id}`}>
          <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors" />
        </Link>
      </div>
    </div>
  );
}
