"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Calendar, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { Tables } from "@/lib/supabase/types";
import { createAudit } from "@/lib/actions/audits";

const statusConfig: Record<string, { label: string; className: string }> = {
  scheduled: {
    label: "Scheduled",
    className: "bg-status-in-progress/10 text-status-in-progress border-status-in-progress/20",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-status-submitted/10 text-status-submitted border-status-submitted/20",
  },
  report_drafted: {
    label: "Report Drafted",
    className: "bg-muted text-muted-foreground border-border",
  },
  delivered: {
    label: "Delivered",
    className: "bg-status-approved/10 text-status-approved border-status-approved/20",
  },
};

const auditTypeLabels: Record<string, string> = {
  shadow: "Shadow",
  co_led: "Co-led",
  solo: "Solo",
};

export function AuditsClient({ audits }: { audits: Tables<"audits">[] }) {
  const [open, setOpen] = useState(false);
  const [selfSourced, setSelfSourced] = useState(false);
  const [isPending, startTransition] = useTransition();

  const shadow = audits.filter((a) => a.audit_type === "shadow");
  const coLed = audits.filter((a) => a.audit_type === "co_led");
  const solo = audits.filter((a) => a.audit_type === "solo");

  const soloDelivered = solo.filter((a) => a.status === "delivered").length;
  const soloSelfSourced = solo.filter(
    (a) => a.is_self_sourced && a.status === "delivered"
  ).length;

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        await createAudit(formData);
        setOpen(false);
        toast.success("Audit created");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create audit");
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Audits</h1>
          <p className="text-sm text-muted-foreground">
            {audits.length} total audits tracked
          </p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setSelfSourced(false); }}>
          <DialogTrigger>
            <Button size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Audit
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Audit</DialogTitle>
            </DialogHeader>
            <form action={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="audit_type">Audit Type</Label>
                <Select name="audit_type" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="shadow">Shadow</SelectItem>
                    <SelectItem value="co_led">Co-led</SelectItem>
                    <SelectItem value="solo">Solo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="client_name">Client Name</Label>
                <Input
                  id="client_name"
                  name="client_name"
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduled_date">Scheduled Date</Label>
                <Input
                  id="scheduled_date"
                  name="scheduled_date"
                  type="date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select name="status" defaultValue="scheduled">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="report_drafted">Report Drafted</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="is_self_sourced"
                  checked={selfSourced}
                  onCheckedChange={setSelfSourced}
                />
                <input type="hidden" name="is_self_sourced" value={selfSourced ? "true" : "false"} />
                <Label htmlFor="is_self_sourced">Self-sourced</Label>
              </div>
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Creating..." : "Create Audit"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="shadow">
        <TabsList>
          <TabsTrigger value="shadow">Shadow ({shadow.length})</TabsTrigger>
          <TabsTrigger value="co_led">Co-led ({coLed.length})</TabsTrigger>
          <TabsTrigger value="solo">Solo ({solo.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="shadow" className="mt-4">
          <AuditList audits={shadow} type="shadow" />
        </TabsContent>

        <TabsContent value="co_led" className="mt-4">
          <AuditList audits={coLed} type="co_led" />
        </TabsContent>

        <TabsContent value="solo" className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Solo Audits Delivered
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {soloDelivered} / 10
                </div>
                <Progress
                  value={(soloDelivered / 10) * 100}
                  className="mt-2"
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Self-sourced
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {soloSelfSourced} / 5
                </div>
                <Progress
                  value={(soloSelfSourced / 5) * 100}
                  className="mt-2"
                />
              </CardContent>
            </Card>
          </div>
          <AuditList audits={solo} type="solo" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AuditList({
  audits,
  type,
}: {
  audits: Tables<"audits">[];
  type: string;
}) {
  if (audits.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground">
          No {auditTypeLabels[type]?.toLowerCase()} audits yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {audits.map((audit, idx) => {
        const status = statusConfig[audit.status] ?? {
          label: audit.status,
          className: "bg-muted text-muted-foreground",
        };
        return (
          <Link key={audit.id} href={`/audits/${audit.id}`}>
            <Card className="transition-colors hover:bg-muted/50 cursor-pointer">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <span className="font-medium">
                    {audit.client_name || `Audit #${idx + 1}`}
                  </span>
                  {audit.is_self_sourced && (
                    <Badge
                      variant="outline"
                      className="gap-1 bg-status-approved/10 text-status-approved border-status-approved/20"
                    >
                      <UserCheck className="h-3 w-3" />
                      Self-sourced
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {audit.scheduled_date && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(audit.scheduled_date).toLocaleDateString()}
                    </span>
                  )}
                  <Badge variant="outline" className={status.className}>
                    {status.label}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
