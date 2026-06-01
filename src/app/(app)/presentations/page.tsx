import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/types";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { Presentation, ArrowRight, Lock } from "lucide-react";
import { LEVEL_TITLES } from "@/lib/utils/constants";

export const metadata: Metadata = { title: "Presentations — Progress Hub" };

const statusLabel: Record<string, string> = {
  not_started: "Not Started",
  drafting: "Drafting",
  rehearsing: "Rehearsing",
  delivered: "Delivered",
};

const statusVariant: Record<string, "outline" | "default" | "secondary" | "destructive"> = {
  not_started: "outline",
  drafting: "secondary",
  rehearsing: "default",
  delivered: "default",
};

export default async function PresentationsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: presentations } = user
    ? await supabase
        .from("presentations")
        .select("*")
        .eq("user_id", user.id)
        .order("level")
    : { data: [] as Tables<"presentations">[] };

  const presMap = new Map(
    (presentations ?? []).map((p) => [p.level, p])
  );

  const levels = [1, 2, 3] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Presentations</h1>
        <p className="text-sm text-muted-foreground">
          Prepare your promotion-gate presentations for each level
        </p>
      </div>

      <div className="grid gap-4">
        {levels.map((level) => {
          const pres = presMap.get(level);
          const status = pres?.status ?? "not_started";

          return (
            <Link key={level} href={`/presentations/${level}`}>
              <Card className="transition-colors hover:bg-accent/50">
                <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <Presentation className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">
                        {LEVEL_TITLES[level]?.full ?? `Level ${level}`} Presentation
                      </CardTitle>
                      <LevelBadge level={level} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      30-60 minute presentation to leadership
                    </p>
                  </div>
                  <Badge variant={statusVariant[status]}>
                    {statusLabel[status]}
                  </Badge>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                {pres?.delivered_date && (
                  <CardContent className="pt-0">
                    <p className="text-xs text-muted-foreground">
                      Delivered on {new Date(pres.delivered_date).toLocaleDateString()}
                    </p>
                  </CardContent>
                )}
              </Card>
            </Link>
          );
        })}

        <Card className="border-dashed opacity-60">
          <CardHeader className="flex flex-row items-center gap-4 space-y-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
              <Lock className="h-5 w-5 text-muted-foreground/40" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-base">
                {LEVEL_TITLES[4]?.full ?? "Level 4"} Presentation
              </CardTitle>
              <p className="text-sm text-muted-foreground">Coming soon</p>
            </div>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
