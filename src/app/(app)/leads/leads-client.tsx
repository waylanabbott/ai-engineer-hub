"use client";

import { useState, useMemo, useTransition } from "react";
import { toast } from "sonner";
import {
  Plus,
  LayoutGrid,
  List,
  MessageSquare,
  Building2,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Tables } from "@/lib/supabase/types";
import { createLead, updateLead, addInteraction } from "@/lib/actions/leads";

const stages = [
  "sourced",
  "contacted",
  "discovery_scheduled",
  "qualified",
  "closed_won",
  "closed_lost",
] as const;

const stageConfig: Record<string, { label: string; className: string }> = {
  sourced: {
    label: "Sourced",
    className: "bg-status-todo/10 text-status-todo border-status-todo/20",
  },
  contacted: {
    label: "Contacted",
    className: "bg-status-in-progress/10 text-status-in-progress border-status-in-progress/20",
  },
  discovery_scheduled: {
    label: "Discovery",
    className: "bg-status-submitted/10 text-status-submitted border-status-submitted/20",
  },
  qualified: {
    label: "Qualified",
    className: "bg-muted text-muted-foreground border-border",
  },
  closed_won: {
    label: "Won",
    className: "bg-status-approved/10 text-status-approved border-status-approved/20",
  },
  closed_lost: {
    label: "Lost",
    className: "bg-status-needs-revision/10 text-status-needs-revision border-status-needs-revision/20",
  },
};

const interactionTypes = [
  "email",
  "call",
  "meeting",
  "linkedin",
  "other",
] as const;

export function LeadsClient({
  leads,
  interactions,
}: {
  leads: Tables<"leads">[];
  interactions: Tables<"lead_interactions">[];
}) {
  const [view, setView] = useState<"table" | "kanban">("table");
  const [addOpen, setAddOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Tables<"leads"> | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  const interactionsByLead = useMemo(() => {
    const map = new Map<string, Tables<"lead_interactions">[]>();
    for (const i of interactions) {
      const list = map.get(i.lead_id) ?? [];
      list.push(i);
      map.set(i.lead_id, list);
    }
    return map;
  }, [interactions]);

  const sourcedCount = leads.length;

  function lastInteractionDate(leadId: string): string | null {
    const list = interactionsByLead.get(leadId);
    if (!list || list.length === 0) return null;
    return list[0].occurred_at;
  }

  function handleCreateLead(formData: FormData) {
    startTransition(async () => {
      try {
        await createLead(formData);
        setAddOpen(false);
        toast.success("Lead added");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to create lead"
        );
      }
    });
  }

  function handleLogInteraction(formData: FormData) {
    if (!selectedLead) return;
    startTransition(async () => {
      try {
        await addInteraction(selectedLead.id, formData);
        toast.success("Interaction logged");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to log interaction"
        );
      }
    });
  }

  function handleUpdateStage(leadId: string, newStage: string) {
    startTransition(async () => {
      try {
        const lead = leads.find((l) => l.id === leadId);
        if (!lead) return;
        const fd = new FormData();
        fd.set("name", lead.name);
        fd.set("company", lead.company ?? "");
        fd.set("source", lead.source ?? "");
        fd.set("stage", newStage);
        fd.set("notes", lead.notes ?? "");
        await updateLead(leadId, fd);
        toast.success("Stage updated");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to update stage"
        );
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Leads</h1>
          <p className="text-sm text-muted-foreground">
            {sourcedCount} / 5 leads sourced
          </p>
          <Progress
            value={Math.min((sourcedCount / 5) * 100, 100)}
            className="mt-1 w-48"
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border">
            <Button
              variant={view === "table" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setView("table")}
              className="rounded-r-none"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={view === "kanban" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setView("kanban")}
              className="rounded-l-none"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Lead
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Lead</DialogTitle>
              </DialogHeader>
              <form action={handleCreateLead} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" name="name" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Company</Label>
                  <Input id="company" name="company" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="source">Source</Label>
                  <Input
                    id="source"
                    name="source"
                    placeholder="e.g. Referral, LinkedIn"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stage">Stage</Label>
                  <Select name="stage" defaultValue="sourced">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {stages.map((s) => (
                        <SelectItem key={s} value={s}>
                          {stageConfig[s].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" name="notes" rows={3} />
                </div>
                <Button type="submit" className="w-full" disabled={isPending}>
                  {isPending ? "Adding..." : "Add Lead"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {view === "table" ? (
        <TableView
          leads={leads}
          lastInteractionDate={lastInteractionDate}
          onSelect={setSelectedLead}
        />
      ) : (
        <KanbanView
          leads={leads}
          lastInteractionDate={lastInteractionDate}
          onSelect={setSelectedLead}
          onStageChange={handleUpdateStage}
        />
      )}

      <Sheet
        open={!!selectedLead}
        onOpenChange={(open) => !open && setSelectedLead(null)}
      >
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          {selectedLead && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedLead.name}</SheetTitle>
                {selectedLead.company && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Building2 className="h-3 w-3" />
                    {selectedLead.company}
                  </p>
                )}
              </SheetHeader>

              <div className="mt-6 space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium">Stage:</span>
                    <Badge
                      variant="outline"
                      className={
                        stageConfig[selectedLead.stage]?.className ?? ""
                      }
                    >
                      {stageConfig[selectedLead.stage]?.label ??
                        selectedLead.stage}
                    </Badge>
                  </div>
                  {selectedLead.source && (
                    <p className="text-sm text-muted-foreground">
                      Source: {selectedLead.source}
                    </p>
                  )}
                  {selectedLead.notes && (
                    <p className="text-sm mt-2">{selectedLead.notes}</p>
                  )}
                </div>

                <Separator />

                <div>
                  <h3 className="text-sm font-semibold mb-3">
                    Log Interaction
                  </h3>
                  <form
                    action={handleLogInteraction}
                    className="space-y-3"
                  >
                    <div className="space-y-1">
                      <Label className="text-xs">Type</Label>
                      <Select
                        name="interaction_type"
                        defaultValue="email"
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {interactionTypes.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t.charAt(0).toUpperCase() + t.slice(1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Date</Label>
                      <Input
                        name="occurred_at"
                        type="date"
                        defaultValue={
                          new Date().toISOString().split("T")[0]
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Summary</Label>
                      <Textarea
                        name="summary"
                        rows={2}
                        required
                        placeholder="What happened?"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Next Step</Label>
                      <Input
                        name="next_step"
                        placeholder="Optional follow-up"
                      />
                    </div>
                    <Button
                      type="submit"
                      size="sm"
                      className="w-full"
                      disabled={isPending}
                    >
                      {isPending ? "Logging..." : "Log Interaction"}
                    </Button>
                  </form>
                </div>

                <Separator />

                <div>
                  <h3 className="text-sm font-semibold mb-3">
                    Interaction History
                  </h3>
                  {(interactionsByLead.get(selectedLead.id) ?? []).length ===
                  0 ? (
                    <p className="text-sm text-muted-foreground">
                      No interactions logged yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {(interactionsByLead.get(selectedLead.id) ?? []).map(
                        (interaction) => (
                          <div
                            key={interaction.id}
                            className="rounded-lg border p-3 space-y-1"
                          >
                            <div className="flex items-center justify-between">
                              <Badge variant="outline" className="text-xs">
                                {interaction.interaction_type}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {new Date(
                                  interaction.occurred_at
                                ).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-sm">{interaction.summary}</p>
                            {interaction.next_step && (
                              <p className="text-xs text-muted-foreground">
                                Next: {interaction.next_step}
                              </p>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function TableView({
  leads,
  lastInteractionDate,
  onSelect,
}: {
  leads: Tables<"leads">[];
  lastInteractionDate: (id: string) => string | null;
  onSelect: (lead: Tables<"leads">) => void;
}) {
  if (leads.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground">No leads yet.</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="hidden sm:table-cell">Company</TableHead>
            <TableHead className="hidden md:table-cell">Source</TableHead>
            <TableHead>Stage</TableHead>
            <TableHead className="hidden sm:table-cell">Last Interaction</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.map((lead) => {
            const lastDate = lastInteractionDate(lead.id);
            return (
              <TableRow
                key={lead.id}
                className="cursor-pointer"
                onClick={() => onSelect(lead)}
              >
                <TableCell>
                  <div className="font-medium">{lead.name}</div>
                  <div className="text-xs text-muted-foreground sm:hidden">
                    {lead.company}
                    {lastDate && (
                      <> &middot; {new Date(lastDate).toLocaleDateString()}</>
                    )}
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">{lead.company ?? "-"}</TableCell>
                <TableCell className="hidden md:table-cell">{lead.source ?? "-"}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={stageConfig[lead.stage]?.className ?? ""}
                  >
                    {stageConfig[lead.stage]?.label ?? lead.stage}
                  </Badge>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  {lastDate ? (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(lastDate).toLocaleDateString()}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">-</span>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

function KanbanView({
  leads,
  lastInteractionDate,
  onSelect,
  onStageChange,
}: {
  leads: Tables<"leads">[];
  lastInteractionDate: (id: string) => string | null;
  onSelect: (lead: Tables<"leads">) => void;
  onStageChange: (leadId: string, newStage: string) => void;
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-4">
      {stages.map((stage) => {
        const stageLeads = leads.filter((l) => l.stage === stage);
        const config = stageConfig[stage];
        return (
          <div
            key={stage}
            className="flex-shrink-0 w-52 sm:w-60 rounded-lg border bg-muted/30 p-3"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const leadId = e.dataTransfer.getData("text/plain");
              if (leadId) onStageChange(leadId, stage);
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">{config.label}</h3>
              <Badge variant="secondary" className="text-xs">
                {stageLeads.length}
              </Badge>
            </div>
            <div className="space-y-2">
              {stageLeads.map((lead) => {
                const lastDate = lastInteractionDate(lead.id);
                return (
                  <Card
                    key={lead.id}
                    className="cursor-pointer transition-colors hover:bg-muted/50"
                    draggable
                    onDragStart={(e) =>
                      e.dataTransfer.setData("text/plain", lead.id)
                    }
                    onClick={() => onSelect(lead)}
                  >
                    <CardContent className="p-3 space-y-1">
                      <p className="text-sm font-medium">{lead.name}</p>
                      {lead.company && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {lead.company}
                        </p>
                      )}
                      {lastDate && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          {new Date(lastDate).toLocaleDateString()}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
              {stageLeads.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No leads
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
