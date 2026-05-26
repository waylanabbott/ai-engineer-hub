"use client";

import { usePathname, useRouter } from "next/navigation";
import { useProfile } from "@/lib/hooks/useProfile";
import { Shield, ArrowLeft } from "lucide-react";

export function AdminToggle() {
  const profile = useProfile();
  const pathname = usePathname();
  const router = useRouter();

  if (!profile?.has_admin_access) return null;

  const isInAdmin = pathname.startsWith("/admin");

  return (
    <button
      onClick={() => router.push(isInAdmin ? "/" : "/admin")}
      className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-all border border-border/50 hover:border-border hover:shadow-sm"
    >
      {isInAdmin ? (
        <>
          <ArrowLeft className="h-3.5 w-3.5" />
          Exit Admin
        </>
      ) : (
        <>
          <Shield className="h-3.5 w-3.5 text-david-red" />
          Enter Admin
        </>
      )}
    </button>
  );
}
