"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import { Button } from "@/components/ui/button";

export function GitHubBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="relative glass-card rounded-xl p-5 flex items-center gap-4 border border-david-red/20">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-david-red/10 shrink-0">
        <GitHubIcon className="h-5 w-5 text-david-red" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">Connect your GitHub</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Automatically import your projects and match them to curriculum requirements.
        </p>
      </div>
      <Link href="/settings?github=connect">
        <Button size="sm" className="shrink-0">
          Connect
        </Button>
      </Link>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="absolute top-2 right-2 text-muted-foreground/50 hover:text-muted-foreground"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
