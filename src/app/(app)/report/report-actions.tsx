"use client";

import { Button } from "@/components/ui/button";
import { Printer, Link2 } from "lucide-react";
import { toast } from "sonner";

export function ReportActions() {
  function handlePrint() {
    window.print();
  }

  function handleCopyLink() {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied");
  }

  return (
    <div className="flex gap-2 print:hidden">
      <Button size="sm" variant="outline" onClick={handleCopyLink} className="gap-1.5 text-xs">
        <Link2 className="h-3.5 w-3.5" />
        Copy link
      </Button>
      <Button size="sm" onClick={handlePrint} className="gap-1.5 text-xs">
        <Printer className="h-3.5 w-3.5" />
        Print / PDF
      </Button>
    </div>
  );
}
