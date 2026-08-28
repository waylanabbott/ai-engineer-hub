import Link from "next/link";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { TRACK_BORDER_COLORS, TRACK_LABELS } from "@/lib/utils/constants";
import { ArrowRight } from "lucide-react";

type UpNextItem = {
  id: string;
  title: string;
  level: number;
  track: string;
  status: string;
};

export function UpNextList({ items }: { items: UpNextItem[] }) {
  if (items.length === 0) {
    return (
      <div className="glass-card rounded-2xl border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground">
          All caught up! No pending items.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => {
        const borderColor =
          TRACK_BORDER_COLORS[item.track as keyof typeof TRACK_BORDER_COLORS] ?? "border-border";
        return (
          <Link
            key={item.id}
            href={`/curriculum/${item.id}`}
            className={`glass-card group flex items-center gap-3 rounded-xl p-3.5 border-l-2 ${borderColor} transition-all hover:shadow-md hover:shadow-black/5 hover:-translate-y-px`}
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{item.title}</p>
              <p className="text-xs text-muted-foreground">
                {item.status === "in_progress" ? (
                  <span className="text-status-in-progress">In progress</span>
                ) : (
                  TRACK_LABELS[item.track] ?? item.track
                )}
              </p>
            </div>
            <LevelBadge level={item.level as 1 | 2 | 3} />
            <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors" />
          </Link>
        );
      })}
    </div>
  );
}
