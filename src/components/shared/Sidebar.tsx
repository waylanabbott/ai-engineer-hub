"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  BookOpen,
  FolderKanban,
  MessageSquare,
  Link2,
  ClipboardCheck,
  Users,
  GitPullRequest,
  FileText,
  Presentation,
  LogOut,
  Menu,
  Sparkles,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { useProfile } from "@/lib/hooks/useProfile";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/curriculum", label: "Curriculum", icon: BookOpen, emphasis: true },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/prompts", label: "Prompts", icon: MessageSquare },
  { href: "/chains", label: "Chains", icon: Link2 },
  { href: "/audits", label: "Audits", icon: ClipboardCheck },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/prs", label: "PRs", icon: GitPullRequest },
  { href: "/docs", label: "Docs", icon: FileText },
  { href: "/presentations", label: "Presentations", icon: Presentation },
];

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const profile = useProfile();
  const isAdmin = profile?.role === "admin";

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold tracking-tight text-sidebar-foreground">
            Progress Hub
          </p>
          <p className="text-[10px] text-sidebar-muted">AI Engineer Path</p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 overflow-y-auto">
        <p className="px-3 pb-2 pt-4 text-[10px] font-semibold uppercase tracking-widest text-sidebar-muted">
          Navigation
        </p>
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition-all",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-sm"
                  : "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                item.emphasis &&
                  !isActive &&
                  "text-sidebar-foreground/80 font-medium"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
              {item.emphasis && !isActive && (
                <span className="ml-auto flex h-1.5 w-1.5 rounded-full bg-blue-500" />
              )}
            </Link>
          );
        })}

        {isAdmin && (
          <>
            <p className="px-3 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-widest text-sidebar-muted">
              Admin
            </p>
            <Link
              href="/admin"
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition-all",
                pathname.startsWith("/admin")
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-sm"
                  : "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <Shield className="h-4 w-4 shrink-0" />
              Team Review
            </Link>
          </>
        )}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-sidebar-foreground/50 transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-[260px] shrink-0 bg-sidebar lg:block">
      <NavContent />
    </aside>
  );
}

export function MobileSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="lg:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        }
      />
      <SheetContent
        side="left"
        className="w-[260px] p-0 bg-sidebar border-sidebar-border"
      >
        <NavContent onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
