"use client";

import { useState, useMemo } from "react";
import {
  RequirementFilters,
  type Filters,
} from "@/components/curriculum/RequirementFilters";
import {
  RequirementCard,
  type RequirementWithStatus,
} from "@/components/curriculum/RequirementCard";
import { LEVEL_TITLES } from "@/lib/utils/constants";

const defaultFilters: Filters = {
  levels: [1, 2, 3],
  tracks: ["learn", "build", "deliver", "operate"],
  category: "all",
  status: "all",
  hideCompleted: false,
  search: "",
};

export function CurriculumClient({
  requirements,
  categories,
}: {
  requirements: RequirementWithStatus[];
  categories: string[];
}) {
  const [filters, setFilters] = useState<Filters>(defaultFilters);

  const filtered = useMemo(() => {
    return requirements.filter((r) => {
      if (!filters.levels.includes(r.level)) return false;
      if (!filters.tracks.includes(r.track)) return false;
      if (filters.category !== "all" && r.category !== filters.category)
        return false;
      if (filters.status !== "all" && r.status !== filters.status) return false;
      if (filters.hideCompleted && r.status === "approved") return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matchTitle = r.title.toLowerCase().includes(q);
        const matchDesc = r.description?.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc) return false;
      }
      return true;
    });
  }, [requirements, filters]);

  const totalCount = requirements.length;
  const approvedCount = requirements.filter(
    (r) => r.status === "approved"
  ).length;
  const inProgressCount = requirements.filter(
    (r) => r.status === "in_progress"
  ).length;
  const pct = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Curriculum</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track your progress across all levels and tracks.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="text-2xl font-bold tabular-nums">{pct}%</p>
            <p className="text-xs text-muted-foreground">
              {approvedCount} of {totalCount} completed
              {inProgressCount > 0 && (
                <span className="ml-1 text-blue-600 dark:text-blue-400">
                  &middot; {inProgressCount} in progress
                </span>
              )}
            </p>
          </div>
          <div className="flex gap-4 text-xs text-muted-foreground">
            {[1, 2, 3].map((level) => {
              const levelTotal = requirements.filter(
                (r) => r.level === level
              ).length;
              const levelDone = requirements.filter(
                (r) => r.level === level && r.status === "approved"
              ).length;
              const title = LEVEL_TITLES[level];
              return (
                <div key={level} className="text-right">
                  <p className="font-medium text-foreground tabular-nums">
                    {levelDone}/{levelTotal}
                  </p>
                  <p>{title?.short ?? `Level ${level}`}</p>
                </div>
              );
            })}
          </div>
        </div>
        <div className="h-2 w-full rounded-full bg-muted/50 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="flex gap-6">
        <div className="hidden w-60 shrink-0 md:block">
          <div className="sticky top-6">
            <RequirementFilters
              filters={filters}
              onFiltersChange={setFilters}
              categories={categories}
            />
          </div>
        </div>

        <div className="flex-1 space-y-2">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed p-12 text-center">
              <p className="text-sm text-muted-foreground">
                No requirements match your filters.
              </p>
            </div>
          ) : (
            filtered.map((req) => (
              <RequirementCard key={req.id} req={req} />
            ))
          )}
          <p className="text-xs text-muted-foreground text-center pt-4 pb-2">
            Showing {filtered.length} of {totalCount}
          </p>
        </div>
      </div>
    </div>
  );
}
