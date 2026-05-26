import { BookOpen, Hammer, Megaphone, Settings } from "lucide-react";

const trackConfig = {
  learn: {
    icon: BookOpen,
    label: "Learn",
    bar: "bg-david-red",
    bg: "bg-david-red/10",
    text: "text-david-red",
  },
  build: {
    icon: Hammer,
    label: "Build",
    bar: "bg-foreground/70",
    bg: "bg-foreground/5",
    text: "text-foreground/70",
  },
  deliver: {
    icon: Megaphone,
    label: "Deliver",
    bar: "bg-david-red-light",
    bg: "bg-david-red-light/10",
    text: "text-david-red-light",
  },
  operate: {
    icon: Settings,
    label: "Operate",
    bar: "bg-muted-foreground",
    bg: "bg-muted-foreground/10",
    text: "text-muted-foreground",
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
          className={`h-full rounded-full ${config.bar} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
