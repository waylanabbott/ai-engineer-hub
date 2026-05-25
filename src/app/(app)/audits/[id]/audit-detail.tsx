"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Tables } from "@/lib/supabase/types";
import { updateAudit, deleteAudit } from "@/lib/actions/audits";

type Finding = {
  title: string;
  severity: string;
  description: string;
  recommendation: string;
};

export function AuditDetail({ audit }: { audit: Tables<"audits"> }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const initialFindings: Finding[] = Array.isArray(audit.findings)
    ? (audit.findings as Finding[])
    : [];

  const [findings, setFindings] = useState<Finding[]>(initialFindings);

  function addFinding() {
    setFindings((prev) => [
      ...prev,
      { title: "", severity: "low", description: "", recommendation: "" },
    ]);
  }

  function removeFinding(index: number) {
    setFindings((prev) => prev.filter((_, i) => i !== index));
  }

  function updateFinding(index: number, field: keyof Finding, value: string) {
    setFindings((prev) =>
      prev.map((f, i) => (i === index ? { ...f, [field]: value } : f))
    );
  }

  function handleSave(formData: FormData) {
    formData.set("findings", JSON.stringify(findings));
    startTransition(async () => {
      try {
        await updateAudit(audit.id, formData);
        toast.success("Audit updated");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to update audit"
        );
      }
    });
  }

  function handleDelete() {
    if (!confirm("Delete this audit? This cannot be undone.")) return;
    startTransition(async () => {
      try {
        await deleteAudit(audit.id);
        toast.success("Audit deleted");
        router.push("/audits");
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to delete audit"
        );
      }
    });
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-center gap-2">
        <Link href="/audits">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          {audit.client_name || "Audit Detail"}
        </h1>
        <Button
          variant="destructive"
          size="sm"
          onClick={handleDelete}
          disabled={isPending}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </Button>
      </div>

      <form action={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="audit_type">Audit Type</Label>
                <Select name="audit_type" defaultValue={audit.audit_type}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="shadow">Shadow</SelectItem>
                    <SelectItem value="co_led">Co-led</SelectItem>
                    <SelectItem value="solo">Solo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select name="status" defaultValue={audit.status}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="report_drafted">
                      Report Drafted
                    </SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="client_name">Client Name</Label>
              <Input
                id="client_name"
                name="client_name"
                defaultValue={audit.client_name ?? ""}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="scheduled_date">Scheduled Date</Label>
                <Input
                  id="scheduled_date"
                  name="scheduled_date"
                  type="date"
                  defaultValue={audit.scheduled_date ?? ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="delivered_date">Delivered Date</Label>
                <Input
                  id="delivered_date"
                  name="delivered_date"
                  type="date"
                  defaultValue={audit.delivered_date ?? ""}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="is_self_sourced"
                name="is_self_sourced"
                value="true"
                defaultChecked={audit.is_self_sourced}
              />
              <Label htmlFor="is_self_sourced">Self-sourced</Label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="report_url">Report URL</Label>
              <Input
                id="report_url"
                name="report_url"
                type="url"
                defaultValue={audit.report_url ?? ""}
                placeholder="https://..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                defaultValue={audit.notes ?? ""}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Findings</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addFinding}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Finding
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {findings.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No findings yet. Add one above.
              </p>
            )}
            {findings.map((finding, idx) => (
              <div key={idx} className="space-y-3 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Finding {idx + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFinding(idx)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Title</Label>
                    <Input
                      value={finding.title}
                      onChange={(e) =>
                        updateFinding(idx, "title", e.target.value)
                      }
                      placeholder="Finding title"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Severity</Label>
                    <Select
                      value={finding.severity}
                      onValueChange={(v) =>
                        v !== null && updateFinding(idx, "severity", v)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="info">Info</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Description</Label>
                  <Textarea
                    value={finding.description}
                    onChange={(e) =>
                      updateFinding(idx, "description", e.target.value)
                    }
                    rows={2}
                    placeholder="What was found"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Recommendation</Label>
                  <Textarea
                    value={finding.recommendation}
                    onChange={(e) =>
                      updateFinding(idx, "recommendation", e.target.value)
                    }
                    rows={2}
                    placeholder="What to do about it"
                  />
                </div>
                {idx < findings.length - 1 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
