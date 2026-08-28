"use client";

import Link from "next/link";
import Image from "next/image";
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
  Settings,
  ListChecks,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { LevelBadge } from "@/components/shared/LevelBadge";
import { useState } from "react";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  emphasis?: boolean;
  trackColor?: string;
};

export type SidebarUser = {
  displayName: string;
  email: string;
  level: number;
  avatarUrl?: string | null;
};

const engineerNav: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/curriculum", label: "Curriculum", icon: BookOpen, emphasis: true, trackColor: "text-track-learn" },
  { href: "/projects", label: "Projects", icon: FolderKanban, trackColor: "text-track-build" },
  { href: "/prompts", label: "Prompts", icon: MessageSquare },
  { href: "/chains", label: "Chains", icon: Link2 },
  { href: "/audits", label: "Audits", icon: ClipboardCheck, trackColor: "text-track-deliver" },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/prs", label: "PRs", icon: GitPullRequest, trackColor: "text-track-operate" },
  { href: "/docs", label: "Docs", icon: FileText },
  { href: "/presentations", label: "Presentations", icon: Presentation },
];

const adminNav: NavItem[] = [
  { href: "/admin", label: "Team Overview", icon: Users },
  { href: "/admin/curriculum", label: "Requirements", icon: ListChecks },
  { href: "/admin/invites", label: "Invites", icon: UserPlus },
];

function NavContent({ onNavigate, user }: { onNavigate?: () => void; user?: SidebarUser }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  const isAdminMode = pathname.startsWith("/admin");
  const navItems = isAdminMode ? adminNav : engineerNav;

  const initials = user?.displayName
    ? user.displayName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : null;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-6">
        <Image
          src="/david-logo.png"
          alt="David"
          width={36}
          height={36}
          className="rounded-xl shadow-lg"
        />
        <div>
          <p className="text-sm font-bold tracking-tight text-sidebar-foreground font-heading">
            Progress Hub
          </p>
          <p className="text-[10px] text-sidebar-muted">
            {isAdminMode ? "Admin" : "AI Engineer Path"}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 overflow-y-auto">
        <p className="px-3 pb-2 pt-4 text-[10px] font-semibold uppercase tracking-widest text-sidebar-muted">
          {isAdminMode ? "Admin" : "Navigation"}
        </p>
        {navItems.map((item) => {
          const isActive =
            item.href === "/" && !isAdminMode
              ? pathname === "/"
              : item.href === "/admin" && isAdminMode
                ? pathname === "/admin" ||
                  pathname.match(/^\/admin\/[a-f0-9-]+$/)
                : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg py-2 text-[13px] transition-all",
                isActive
                  ? "border-l-2 border-david-red bg-sidebar-accent text-sidebar-accent-foreground font-medium pl-[10px] pr-3"
                  : "px-3 text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                item.emphasis &&
                  !isActive &&
                  "text-sidebar-foreground/80 font-medium"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", isActive && item.trackColor)} />
              {item.label}
              {item.emphasis && !isActive && (
                <span className="ml-auto flex h-1.5 w-1.5 rounded-full bg-david-red" />
              )}
            </Link>
          );
        })}

      </nav>

      <div className="border-t border-sidebar-border p-3 space-y-0.5">
        {user && (
          <div className="flex items-center gap-3 px-3 py-2.5 mb-1">
            {user.avatarUrl ? (
              <Image
                src={user.avatarUrl}
                alt={user.displayName}
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-david-red text-[11px] font-semibold text-white">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-sidebar-foreground">
                {user.displayName}
              </p>
              <LevelBadge level={user.level as 1 | 2 | 3} />
            </div>
          </div>
        )}
        <Link
          href="/settings"
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition-all",
            pathname === "/settings"
              ? "border-l-2 border-david-red bg-sidebar-accent text-sidebar-accent-foreground font-medium pl-[10px]"
              : "text-sidebar-foreground/50 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
          )}
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
        <button
          type="button"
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

export function Sidebar({ user }: { user?: SidebarUser }) {
  return (
    <aside className="hidden w-[260px] shrink-0 bg-sidebar lg:block">
      <NavContent user={user} />
    </aside>
  );
}

export function MobileSidebar({ user }: { user?: SidebarUser }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation menu">
            <Menu className="h-5 w-5" />
          </Button>
        }
      />
      <SheetContent
        side="left"
        className="w-[260px] p-0 bg-sidebar border-sidebar-border"
      >
        <NavContent onNavigate={() => setOpen(false)} user={user} />
      </SheetContent>
    </Sheet>
  );
}
