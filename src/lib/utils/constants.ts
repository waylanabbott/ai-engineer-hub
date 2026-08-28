export const TRACK_COLORS = {
  learn: "bg-track-learn",
  build: "bg-track-build",
  deliver: "bg-track-deliver",
  operate: "bg-track-operate",
} as const;

export const TRACK_BORDER_COLORS = {
  learn: "border-track-learn",
  build: "border-track-build",
  deliver: "border-track-deliver",
  operate: "border-track-operate",
} as const;

export const TRACK_TEXT_COLORS = {
  learn: "text-track-learn",
  build: "text-track-build",
  deliver: "text-track-deliver",
  operate: "text-track-operate",
} as const;

export const LEVEL_COLORS = {
  1: "bg-level-1",
  2: "bg-level-2",
  3: "bg-level-3",
} as const;

export const LEVEL_TITLES: Record<number, { short: string; full: string }> = {
  1: { short: "AI Intern I", full: "AI Intern I" },
  2: { short: "AI Intern II", full: "AI Intern II" },
  3: { short: "Jr. AI Eng I", full: "Junior AI Engineer I" },
  4: { short: "Jr. AI Eng II", full: "Junior AI Engineer II" },
  5: { short: "Sr. AI Eng I", full: "Senior AI Engineer I" },
  6: { short: "Sr. AI Eng II", full: "Senior AI Engineer II" },
};

export const STATUS_CONFIG = {
  todo: { label: "To Do", variant: "outline" as const },
  in_progress: { label: "In Progress", variant: "default" as const },
  submitted: { label: "Submitted", variant: "secondary" as const },
  approved: { label: "Approved", variant: "default" as const },
  needs_revision: { label: "Needs Revision", variant: "destructive" as const },
} as const;

export const TRACKS = ["learn", "build", "deliver", "operate"] as const;
export const LEVELS = [1, 2, 3] as const;

export type Track = (typeof TRACKS)[number];
export type Level = (typeof LEVELS)[number];

export const TRACK_SUBTLE_BG = {
  learn: "bg-track-learn-subtle",
  build: "bg-track-build-subtle",
  deliver: "bg-track-deliver-subtle",
  operate: "bg-track-operate-subtle",
} as const;

export const TRACK_LABELS: Record<string, string> = {
  learn: "Learn",
  build: "Build",
  deliver: "Deliver",
  operate: "Operate",
};
