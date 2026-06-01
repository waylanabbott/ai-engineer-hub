"use client";

import { Button } from "@/components/ui/button";
import { AlertCircle, RotateCcw, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-24">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-david-red/10">
        <AlertCircle className="h-6 w-6 text-david-red" />
      </div>
      <div className="text-center">
        <h1 className="text-xl font-bold tracking-tight mb-2">Something went wrong</h1>
        <p className="text-sm text-muted-foreground max-w-md">
          {error.message || "An unexpected error occurred."}
        </p>
        {error.digest && (
          <p className="text-xs text-muted-foreground/50 mt-2 font-mono">
            Error ID: {error.digest}
          </p>
        )}
      </div>
      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={reset} className="gap-2">
          <RotateCcw className="h-3.5 w-3.5" />
          Try again
        </Button>
        <Link href="/">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-3.5 w-3.5" />
            Go home
          </Button>
        </Link>
      </div>
    </div>
  );
}
