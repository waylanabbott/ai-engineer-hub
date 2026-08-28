import { Sidebar, MobileSidebar } from "@/components/shared/Sidebar";
import type { SidebarUser } from "@/components/shared/Sidebar";
import { AdminToggle } from "@/components/shared/AdminToggle";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { createClient } from "@/lib/supabase/server";

async function getSidebarUser(): Promise<SidebarUser | undefined> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return undefined;

  const [{ data: profile }, { data: requirements }, { data: submissions }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("display_name, avatar_url")
        .eq("id", user.id)
        .single(),
      supabase.from("requirements").select("id, level"),
      supabase
        .from("submissions")
        .select("requirement_id, status")
        .eq("user_id", user.id)
        .eq("is_current", true),
    ]);

  const statusMap = new Map(
    (submissions ?? []).map((s) => [s.requirement_id, s.status])
  );
  const highestComplete =
    [3, 2, 1].find((level) => {
      const reqs = (requirements ?? []).filter((r) => r.level === level);
      return (
        reqs.length > 0 &&
        reqs.every((r) => statusMap.get(r.id) === "approved")
      );
    }) ?? 0;
  const currentLevel = Math.min(highestComplete + 1, 3);

  return {
    displayName: profile?.display_name ?? user.email?.split("@")[0] ?? "User",
    email: user.email ?? "",
    level: currentLevel,
    avatarUrl: profile?.avatar_url ?? null,
  };
}

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSidebarUser();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar user={user} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="h-[2px] w-full bg-david-red shrink-0" />
        <header className="flex h-14 items-center gap-4 border-b border-border bg-card/80 backdrop-blur-sm px-4">
          <div className="lg:hidden flex items-center gap-4">
            <MobileSidebar user={user} />
            <span className="text-sm font-semibold tracking-tight font-heading">Progress Hub</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <NotificationBell />
            <AdminToggle />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-dot-pattern">
          <div className="p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
