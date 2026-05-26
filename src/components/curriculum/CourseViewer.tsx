"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  X,
  AlertTriangle,
} from "lucide-react";

const EMBEDDABLE_DOMAINS = [
  "anthropic.skilljar.com",
];

function canEmbed(url: string): boolean {
  try {
    const hostname = new URL(url).hostname;
    return EMBEDDABLE_DOMAINS.some((d) => hostname.endsWith(d));
  } catch {
    return false;
  }
}

export function CourseViewer({
  url,
  title,
  onOpen,
}: {
  url: string;
  title: string;
  onOpen?: () => void;
}) {
  const [mode, setMode] = useState<"closed" | "panel" | "fullscreen">("closed");
  const [loadError, setLoadError] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const embeddable = canEmbed(url);

  if (mode === "closed") {
    return (
      <div className="flex items-center gap-2">
        {embeddable ? (
          <Button
            size="sm"
            className="gap-2 bg-david-red hover:bg-david-red-light shadow-lg shadow-david-red/20 text-white"
            onClick={() => { onOpen?.(); setMode("panel"); }}
          >
            Open course
          </Button>
        ) : null}
        <a href={url} target="_blank" rel="noopener noreferrer" onClick={() => onOpen?.()}>
          <Button
            variant={embeddable ? "outline" : "default"}
            size="sm"
            className={
              embeddable
                ? "gap-2"
                : "gap-2 bg-david-red hover:bg-david-red-light shadow-lg shadow-david-red/20 text-white"
            }
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {embeddable ? "Open in new tab" : "Open course"}
          </Button>
        </a>
      </div>
    );
  }

  if (mode === "fullscreen") {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-background">
        <div className="flex h-12 items-center justify-between border-b bg-card px-4 shrink-0">
          <span className="text-sm font-medium truncate">{title}</span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setMode("panel")}
            >
              <Minimize2 className="h-4 w-4" />
            </Button>
            <a href={url} target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setMode("closed")}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <iframe
          ref={iframeRef}
          src={url}
          className="flex-1 w-full border-0"
          title={title}
          allow="clipboard-write"
          onError={() => setLoadError(true)}
        />
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="flex h-10 items-center justify-between border-b px-3">
        <span className="text-xs font-medium truncate text-muted-foreground">
          {title}
        </span>
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setMode("fullscreen")}
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </Button>
          <a href={url} target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </a>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setMode("closed")}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      {loadError ? (
        <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
          <AlertTriangle className="h-8 w-8 text-muted-foreground/40" />
          <div>
            <p className="text-sm font-medium">
              Can&apos;t embed this course
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              This platform doesn&apos;t allow embedding. Open it in a new tab
              instead.
            </p>
          </div>
          <a href={url} target="_blank" rel="noopener noreferrer">
            <Button size="sm" variant="outline" className="gap-2">
              <ExternalLink className="h-3.5 w-3.5" />
              Open in new tab
            </Button>
          </a>
        </div>
      ) : (
        <iframe
          ref={iframeRef}
          src={url}
          className="w-full border-0"
          style={{ height: "70vh" }}
          title={title}
          allow="clipboard-write"
          onError={() => setLoadError(true)}
        />
      )}
    </div>
  );
}
