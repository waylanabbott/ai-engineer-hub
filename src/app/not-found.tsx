import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 bg-background">
      <p className="text-xs font-medium uppercase tracking-[0.25em] text-david-red mb-4">
        404
      </p>
      <h1 className="text-3xl font-bold tracking-tight mb-2">
        Page not found
      </h1>
      <p className="text-sm text-muted-foreground mb-8 text-center max-w-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-lg bg-david-red px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-david-red-light"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to home
      </Link>
    </div>
  );
}
