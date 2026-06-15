"use client";

import { useState, useTransition, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { submitProof, updateSubmissionStatus } from "@/lib/actions/curriculum";
import { Upload, Loader2, FileCheck, CheckCircle2, Link2, FileText } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const INPUT_MODES = [
  { key: "text", label: "Write", icon: FileText },
  { key: "file", label: "Upload", icon: Upload },
  { key: "url", label: "URL", icon: Link2 },
] as const;

type InputMode = (typeof INPUT_MODES)[number]["key"];

export function ProofUploader({
  requirementId,
  proofType,
  currentProofUrl,
  currentProofNotes,
  currentStatus,
}: {
  requirementId: string;
  proofType: string;
  currentProofUrl?: string | null;
  currentProofNotes?: string | null;
  currentStatus?: string;
}) {
  const hasExistingUrl = !!currentProofUrl;
  const hasExistingNotes = !!currentProofNotes && currentProofNotes.length > 50;
  const defaultMode: InputMode = hasExistingNotes && !hasExistingUrl ? "text" : hasExistingUrl ? (currentProofUrl?.startsWith("http") ? "url" : "file") : "text";

  const [mode, setMode] = useState<InputMode>(defaultMode);
  const [proofUrl, setProofUrl] = useState(currentProofUrl ?? "");
  const [proofText, setProofText] = useState(currentProofNotes ?? "");
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [submitted, setSubmitted] = useState(
    currentStatus === "submitted" || currentStatus === "approved"
  );

  const uploadFile = useCallback(async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }

      const { publicUrl } = await res.json();
      setProofUrl(publicUrl);
      toast.success(`Uploaded ${file.name}`);
      if (currentStatus === "todo") {
        await updateSubmissionStatus(requirementId, "in_progress");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }, [currentStatus, requirementId]);

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  }

  function handleSubmit() {
    const formData = new FormData();
    formData.set("requirementId", requirementId);
    formData.set("status", "submitted");

    if (mode === "text") {
      formData.set("proofNotes", proofText);
      if (proofUrl) formData.set("proofUrl", proofUrl);
    } else {
      formData.set("proofUrl", proofUrl);
      formData.set("proofNotes", proofText);
    }

    startTransition(async () => {
      try {
        await submitProof(formData);
        setSubmitted(true);
        toast.success("Proof submitted");
      } catch {
        toast.error("Failed to submit proof");
      }
    });
  }

  const canSubmit =
    mode === "text" ? proofText.trim().length > 0 :
    proofUrl.trim().length > 0;

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-lg bg-muted p-1">
        {INPUT_MODES.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => setMode(m.key)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all",
                mode === m.key
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {m.label}
            </button>
          );
        })}
      </div>

      {mode === "text" && (
        <div className="space-y-2">
          <Label className="text-xs">Write your proof directly</Label>
          <Textarea
            placeholder="Paste or type your prompts, notes, or proof content here..."
            value={proofText}
            onChange={(e) => setProofText(e.target.value)}
            rows={10}
            className="font-mono text-sm leading-relaxed"
          />
          <p className="text-[11px] text-muted-foreground/60">
            {proofText.length.toLocaleString()} / 10,000 characters
          </p>
        </div>
      )}

      {mode === "file" && (
        <div className="space-y-2">
          <Label className="text-xs">Upload file</Label>
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-sm transition-all ${
              dragOver
                ? "border-primary bg-primary/5 text-primary"
                : "border-muted-foreground/20 text-muted-foreground hover:border-muted-foreground/40 hover:bg-muted/30"
            }`}
          >
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Upload className="h-6 w-6" />
            )}
            <p className="text-center">
              {uploading
                ? "Uploading..."
                : dragOver
                  ? "Drop file here"
                  : "Drag & drop a file here, or click to browse"}
            </p>
            <p className="text-[11px] text-muted-foreground/60">
              PDF, PNG, JPG, WebP up to 10MB
            </p>
            <input
              type="file"
              className="absolute inset-0 cursor-pointer opacity-0"
              onChange={handleFileInput}
              disabled={uploading}
              accept=".pdf,.png,.jpg,.jpeg,.webp"
            />
          </div>
          {proofUrl && (
            <a
              href={proofUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-david-red hover:underline"
            >
              <FileCheck className="h-3.5 w-3.5" />
              View uploaded file
            </a>
          )}
        </div>
      )}

      {mode === "url" && (
        <div className="space-y-2">
          <Label className="text-xs">Paste a URL</Label>
          <Input
            type="url"
            placeholder="https://..."
            value={proofUrl}
            onChange={(e) => setProofUrl(e.target.value)}
          />
        </div>
      )}

      {mode !== "text" && (
        <div className="space-y-2">
          <Label className="text-xs">Notes (optional)</Label>
          <Textarea
            placeholder="Additional notes about your proof..."
            value={proofText}
            onChange={(e) => setProofText(e.target.value)}
            rows={3}
          />
        </div>
      )}

      {submitted ? (
        <div className="flex items-center gap-2 rounded-lg bg-green-50 dark:bg-green-950/30 px-4 py-2.5">
          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
          <span className="text-sm font-medium text-green-700 dark:text-green-300">
            Proof submitted — awaiting review
          </span>
        </div>
      ) : (
        <Button
          onClick={handleSubmit}
          disabled={isPending || uploading || !canSubmit}
          size="sm"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit proof"
          )}
        </Button>
      )}
    </div>
  );
}
