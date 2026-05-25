"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { submitProof } from "@/lib/actions/curriculum";
import { Upload, Loader2, FileCheck } from "lucide-react";
import { toast } from "sonner";

export function ProofUploader({
  requirementId,
  proofType,
  currentProofUrl,
  currentProofNotes,
}: {
  requirementId: string;
  proofType: string;
  currentProofUrl?: string | null;
  currentProofNotes?: string | null;
}) {
  const [proofUrl, setProofUrl] = useState(currentProofUrl ?? "");
  const [proofNotes, setProofNotes] = useState(currentProofNotes ?? "");
  const [isPending, startTransition] = useTransition();

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
        }),
      });

      if (!res.ok) throw new Error("Failed to get upload URL");

      const { uploadUrl, publicUrl } = await res.json();

      await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      setProofUrl(publicUrl);
      toast.success("File uploaded");
    } catch {
      toast.error("Upload failed");
    }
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
      {(proofType === "certificate" || proofType === "document") && (
        <div className="space-y-2">
          <Label className="text-xs">Upload file</Label>
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed px-5 py-4 text-sm text-muted-foreground hover:border-foreground/30 hover:bg-muted/50 transition-all">
              <Upload className="h-4 w-4" />
              Choose file
              <input
                type="file"
                className="hidden"
                onChange={handleFileUpload}
                accept=".pdf,.png,.jpg,.jpeg,.webp"
              />
            </label>
            {proofUrl && (
              <a
                href={proofUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:underline dark:text-blue-400"
              >
                <FileCheck className="h-3.5 w-3.5" />
                View uploaded file
              </a>
            )}
          </div>
        </div>
      )}

      {proofType === "url" && (
        <div className="space-y-2">
          <Label className="text-xs">URL</Label>
          <Input
            type="url"
            placeholder="https://..."
            value={proofUrl}
            onChange={(e) => setProofUrl(e.target.value)}
          />
        </div>
      )}

      {proofType === "count" && (
        <p className="text-sm text-muted-foreground">
          This requirement is tracked automatically from your data in the app.
        </p>
      )}

      <div className="space-y-2">
        <Label className="text-xs">Notes</Label>
        <Textarea
          placeholder="Additional notes about your proof..."
          value={proofNotes}
          onChange={(e) => setProofNotes(e.target.value)}
          rows={3}
        />
      </div>

      <Button onClick={handleSubmit} disabled={isPending} size="sm">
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
