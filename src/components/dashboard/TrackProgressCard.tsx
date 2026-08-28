import { BookOpen, Hammer, Megaphone, Settings } from "lucide-react";

const trackConfig = {
  learn: {
    icon: BookOpen,
    label: "Learn",
    bar: "bg-track-learn",
    bg: "bg-track-learn/10",
    text: "text-track-learn",
  },
  build: {
    icon: Hammer,
    label: "Build",
    bar: "bg-track-build",
    bg: "bg-track-build/10",
    text: "text-track-build",
  },
  deliver: {
    icon: Megaphone,
    label: "Deliver",
    bar: "bg-track-deliver",
    bg: "bg-track-deliver/10",
    text: "text-track-deliver",
  },
  operate: {
    icon: Settings,
    label: "Operate",
    bar: "bg-track-operate",
    bg: "bg-track-operate/10",
    text: "text-track-operate",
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
          className={`h-full rounded-full ${config.bar} animate-progress`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
