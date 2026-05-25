import { Badge } from "@/components/ui/badge";
import { LEVEL_TITLES } from "@/lib/utils/constants";

const levelClasses = {
  1: "bg-level-1/10 text-level-1 border-level-1/30",
  2: "bg-level-2/10 text-level-2 border-level-2/30",
  3: "bg-level-3/10 text-level-3 border-level-3/30",
} as const;

export function LevelBadge({ level }: { level: 1 | 2 | 3 }) {
  const title = LEVEL_TITLES[level];
  return (
    <Badge
      variant="outline"
      className={`text-[10px] font-semibold whitespace-nowrap ${levelClasses[level]}`}
    >
      {title?.short ?? `L${level}`}
    </Badge>
  );
}
