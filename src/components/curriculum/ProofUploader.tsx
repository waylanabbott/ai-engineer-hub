"use client";

import { useState, useTransition, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { submitProof, updateSubmissionStatus } from "@/lib/actions/curriculum";
import { Upload, Loader2, FileCheck } from "lucide-react";
import { toast } from "sonner";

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
  const [proofUrl, setProofUrl] = useState(currentProofUrl ?? "");
  const [proofNotes, setProofNotes] = useState(currentProofNotes ?? "");
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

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
  }, []);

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
    formData.set("proofUrl", proofUrl);
    formData.set("proofNotes", proofNotes);
    formData.set("status", "submitted");

    startTransition(async () => {
      try {
        await submitProof(formData);
        toast.success("Proof submitted");
      } catch {
        toast.error("Failed to submit proof");
      }
    });
  }

  return (
    <div className="space-y-4">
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

      <div className="space-y-2">
        <Label className="text-xs">Or paste a URL</Label>
        <Input
          type="url"
          placeholder="https://..."
          value={proofUrl}
          onChange={(e) => setProofUrl(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Notes</Label>
        <Textarea
          placeholder="Additional notes about your proof..."
          value={proofNotes}
          onChange={(e) => setProofNotes(e.target.value)}
          rows={3}
        />
      </div>

      <Button onClick={handleSubmit} disabled={isPending || uploading} size="sm">
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          "Submit proof"
        )}
      </Button>
    </div>
  );
}
