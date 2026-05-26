"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { LEVEL_TITLES } from "@/lib/utils/constants";
import type { Tables } from "@/lib/supabase/types";

type Project = Tables<"projects">;

type Criterion = {
  key: string;
  label: string;
  weight: number;
  minLevel: number;
  check: (p: Project) => boolean;
};

const ALL_CRITERIA: Criterion[] = [
  // Level 1 — basics: ship something with AI
  { key: "vercel_url", label: "Deployed", weight: 20, minLevel: 1, check: (p) => !!p.vercel_url },
  { key: "github_url", label: "GitHub Repo", weight: 15, minLevel: 1, check: (p) => !!p.github_url },
  { key: "has_ai_feature", label: "AI Feature", weight: 25, minLevel: 1, check: (p) => p.has_ai_feature },
  { key: "description", label: "Description", weight: 10, minLevel: 1, check: (p) => !!p.description && p.description.length > 10 },
  // Level 2 — real app: auth, database, integrations
  { key: "has_auth", label: "Auth", weight: 20, minLevel: 2, check: (p) => p.has_auth },
  { key: "table_count", label: "3+ Tables", weight: 15, minLevel: 2, check: (p) => p.table_count >= 3 },
  { key: "has_api_integration", label: "API Integration", weight: 15, minLevel: 2, check: (p) => p.has_api_integration },
  { key: "is_client_facing", label: "Client Facing", weight: 15, minLevel: 2, check: (p) => p.is_client_facing },
  // Level 3 — production: security, infra
  { key: "has_rls", label: "RLS", weight: 20, minLevel: 3, check: (p) => p.has_rls },
  { key: "has_aws_infra", label: "AWS Infra", weight: 15, minLevel: 3, check: (p) => p.has_aws_infra },
];

function getCriteriaForLevel(level: number) {
  return ALL_CRITERIA.filter((c) => c.minLevel <= level);
}

function gradeProject(p: Project) {
  const criteria = getCriteriaForLevel(p.level_target);
  let score = 0;
  let maxScore = 0;
  const results = criteria.map((c) => {
    const met = c.check(p);
    maxScore += c.weight;
    if (met) score += c.weight;
    return { ...c, met };
  });
  const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const grade =
    pct >= 90 ? "A" : pct >= 75 ? "B" : pct >= 60 ? "C" : pct >= 40 ? "D" : "F";
  const gradeColor =
    pct >= 90
      ? "text-green-500"
      : pct >= 75
        ? "text-david-red"
        : pct >= 60
          ? "text-amber-500"
          : pct >= 40
            ? "text-orange-500"
            : "text-red-500";
  return { score, maxScore, pct, grade, gradeColor, results, criteriaCount: criteria.length };
}

export function ProjectGrader({ projects }: { projects: Project[] }) {
  const { graded, avgScore, gapsByLevel } = useMemo(() => {
    const g = projects.map((p) => ({ project: p, ...gradeProject(p) }));
    const avg =
      g.length > 0
        ? Math.round(g.reduce((s, item) => s + item.pct, 0) / g.length)
        : 0;

    const levels = [1, 2, 3];
    const gaps = levels.map((level) => {
      const levelProjects = g.filter((item) => item.project.level_target === level);
      if (levelProjects.length === 0) return null;

      const criteria = getCriteriaForLevel(level);
      const missing = criteria
        .map((c) => ({
          label: c.label,
          count: levelProjects.filter(
            (item) => !item.results.find((r) => r.key === c.key)?.met
          ).length,
          total: levelProjects.length,
        }))
        .filter((m) => m.count > 0)
        .sort((a, b) => b.count - a.count);

      return { level, projectCount: levelProjects.length, missing };
    }).filter(Boolean);

    return { graded: g, avgScore: avg, gapsByLevel: gaps };
  }, [projects]);

  if (projects.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-6">
        <h3 className="text-sm font-semibold mb-2">Project Quality</h3>
        <p className="text-xs text-muted-foreground">
          No projects submitted yet.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Project Quality</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {projects.length} project{projects.length !== 1 && "s"} &middot;
            graded by level
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold tabular-nums">{avgScore}%</p>
          <p className="text-[10px] text-muted-foreground">avg score</p>
        </div>
      </div>

      {/* Gap analysis by level */}
      {gapsByLevel.map((gap) => {
        if (!gap || gap.missing.length === 0) return null;
        return (
          <div key={gap.level}>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">
              L{gap.level} Gaps ({gap.projectCount} project{gap.projectCount !== 1 && "s"})
            </p>
            <div className="space-y-1">
              {gap.missing.slice(0, 4).map((m) => (
                <div key={m.label} className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-red-400"
                      style={{ width: `${(m.count / m.total) * 100}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground w-24 text-right">
                    {m.label}
                  </span>
                  <span className="text-[11px] font-medium tabular-nums w-8">
                    {m.count}/{m.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Individual projects */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
          Projects
        </p>
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
          {graded
            .sort((a, b) => a.project.level_target - b.project.level_target || b.pct - a.pct)
            .map((g) => (
            <div
              key={g.project.id}
              className="flex items-center gap-3 rounded-lg border p-3"
            >
              <span
                className={cn(
                  "text-lg font-bold w-8 text-center shrink-0",
                  g.gradeColor
                )}
              >
                {g.grade}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium truncate">
                    {g.project.name}
                  </p>
                  <span className="text-[9px] bg-muted rounded px-1.5 py-0.5 shrink-0">
                    L{g.project.level_target}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {g.results.map((r) => (
                    <span
                      key={r.key}
                      className={cn(
                        "text-[9px] rounded px-1.5 py-0.5 font-medium",
                        r.met
                          ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400"
                          : "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400"
                      )}
                    >
                      {r.met ? "+" : "-"} {r.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-bold tabular-nums">{g.pct}%</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
