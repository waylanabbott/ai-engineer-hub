"use client";

import { Badge } from "@/components/ui/badge";
import { Circle, Clock, Send, CheckCircle2, AlertCircle } from "lucide-react";

const statusConfig = {
  todo: {
    label: "To Do",
    icon: Circle,
    className:
      "bg-status-todo/10 text-status-todo border-status-todo/20",
  },
  in_progress: {
    label: "In Progress",
    icon: Clock,
    className:
      "bg-status-in-progress/10 text-status-in-progress border-status-in-progress/20",
  },
  submitted: {
    label: "Submitted",
    icon: Send,
    className:
      "bg-status-submitted/10 text-status-submitted border-status-submitted/20",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className:
      "bg-status-approved/10 text-status-approved border-status-approved/20",
  },
  needs_revision: {
    label: "Needs Revision",
    icon: AlertCircle,
    className:
      "bg-status-needs-revision/10 text-status-needs-revision border-status-needs-revision/20",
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
