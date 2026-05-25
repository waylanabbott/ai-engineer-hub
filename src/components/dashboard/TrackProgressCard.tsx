import { BookOpen, Hammer, Megaphone, Settings } from "lucide-react";

const trackConfig = {
  learn: {
    icon: BookOpen,
    label: "Learn",
    gradient: "from-blue-500 to-blue-600",
    bg: "bg-blue-500/10",
    text: "text-blue-600 dark:text-blue-400",
  },
  build: {
    icon: Hammer,
    label: "Build",
    gradient: "from-teal-500 to-teal-600",
    bg: "bg-teal-500/10",
    text: "text-teal-600 dark:text-teal-400",
  },
  deliver: {
    icon: Megaphone,
    label: "Deliver",
    gradient: "from-amber-500 to-amber-600",
    bg: "bg-amber-500/10",
    text: "text-amber-600 dark:text-amber-400",
  },
  operate: {
    icon: Settings,
    label: "Operate",
    gradient: "from-purple-500 to-purple-600",
    bg: "bg-purple-500/10",
    text: "text-purple-600 dark:text-purple-400",
  },
} as const;

export function TrackProgressCard({
  track,
  completed,
  total,
}: {
  track: "learn" | "build" | "deliver" | "operate";
  completed: number;
  total: number;
}) {
  const config = trackConfig[track];
  const Icon = config.icon;
  const pct = total > 0 ? (completed / total) * 100 : 0;

  return (
    <div className="glass-card rounded-2xl p-4 transition-all hover:shadow-lg hover:shadow-black/5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${config.bg}`}>
          <Icon className={`h-4 w-4 ${config.text}`} />
        </div>
        <span className="text-sm font-medium">{config.label}</span>
        <span className="ml-auto text-xs text-muted-foreground tabular-nums">
          {completed}/{total}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-muted/50 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${config.gradient} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
