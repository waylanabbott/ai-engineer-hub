"use client";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export type Filters = {
  levels: number[];
  tracks: string[];
  category: string;
  status: string;
  hideCompleted: boolean;
  search: string;
};

const levelChips = [
  { value: 1, label: "Intern I", color: "bg-level-1/10 text-level-1 border-level-1/30" },
  { value: 2, label: "Intern II", color: "bg-level-2/10 text-level-2 border-level-2/30" },
  { value: 3, label: "Jr. Eng I", color: "bg-level-3/10 text-level-3 border-level-3/30" },
];

const trackChips = [
  { value: "learn", label: "Learn", dot: "bg-track-learn", color: "bg-track-learn/10 text-track-learn border-track-learn/30" },
  { value: "build", label: "Build", dot: "bg-track-build", color: "bg-track-build/10 text-track-build border-track-build/30" },
  { value: "deliver", label: "Deliver", dot: "bg-track-deliver", color: "bg-track-deliver/10 text-track-deliver border-track-deliver/30" },
  { value: "operate", label: "Operate", dot: "bg-track-operate", color: "bg-track-operate/10 text-track-operate border-track-operate/30" },
];

const statusOptions = [
  { value: "all", label: "All statuses" },
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "submitted", label: "Submitted" },
  { value: "approved", label: "Approved" },
  { value: "needs_revision", label: "Needs Revision" },
];

export function RequirementFilters({
  filters,
  onFiltersChange,
  categories,
}: {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  categories: string[];
}) {
  function toggleLevel(level: number) {
    const levels = filters.levels.includes(level)
      ? filters.levels.filter((l) => l !== level)
      : [...filters.levels, level];
    onFiltersChange({ ...filters, levels: levels.length ? levels : [level] });
  }

  function toggleTrack(track: string) {
    const tracks = filters.tracks.includes(track)
      ? filters.tracks.filter((t) => t !== track)
      : [...filters.tracks, track];
    onFiltersChange({ ...filters, tracks: tracks.length ? tracks : [track] });
  }

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search requirements..."
          value={filters.search}
          onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
          className="pl-9"
        />
      </div>

      <div>
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Level</Label>
        <div className="mt-2 inline-flex rounded-lg border border-border bg-muted/30 p-0.5">
          {levelChips.map((chip) => (
            <button
              key={chip.value}
              onClick={() => toggleLevel(chip.value)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                filters.levels.includes(chip.value)
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Track</Label>
        <div className="mt-2 inline-flex rounded-lg border border-border bg-muted/30 p-0.5">
          {trackChips.map((chip) => (
            <button
              key={chip.value}
              onClick={() => toggleTrack(chip.value)}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                filters.tracks.includes(chip.value)
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span className={cn("h-2 w-2 rounded-full", chip.dot)} />
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Category</Label>
        <Select
          value={filters.category}
          onValueChange={(value) => value !== null && onFiltersChange({ ...filters, category: value })}
        >
          <SelectTrigger className="mt-2">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat.replace(/_/g, " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</Label>
        <Select
          value={filters.status}
          onValueChange={(value) => value !== null && onFiltersChange({ ...filters, status: value })}
        >
          <SelectTrigger className="mt-2">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Switch
          id="hide-completed"
          checked={filters.hideCompleted}
          onCheckedChange={(checked) =>
            onFiltersChange({ ...filters, hideCompleted: checked })
          }
        />
        <Label htmlFor="hide-completed" className="text-sm">
          Hide completed
        </Label>
      </div>
    </div>
  );
}
