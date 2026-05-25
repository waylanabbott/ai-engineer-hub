"use client";

import { Badge } from "@/components/ui/badge";
import { Circle, Clock, Send, CheckCircle2, AlertCircle } from "lucide-react";

const statusConfig = {
  todo: {
    label: "To Do",
    icon: Circle,
    className:
      "bg-muted text-muted-foreground border-muted-foreground/20",
  },
  in_progress: {
    label: "In Progress",
    icon: Clock,
    className:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800",
  },
  submitted: {
    label: "Submitted",
    icon: Send,
    className:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className:
      "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/50 dark:text-green-300 dark:border-green-800",
  },
  needs_revision: {
    label: "Needs Revision",
    icon: AlertCircle,
    className:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800",
  },
} as const;

type Status = keyof typeof statusConfig;

export function StatusBadge({ status }: { status: Status }) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={`gap-1 text-[11px] ${config.className}`}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
