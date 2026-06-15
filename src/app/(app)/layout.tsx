import { Sidebar, MobileSidebar } from "@/components/shared/Sidebar";
import { AdminToggle } from "@/components/shared/AdminToggle";
import { NotificationBell } from "@/components/shared/NotificationBell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="h-[2px] w-full bg-david-red shrink-0" />
        <header className="flex h-14 items-center gap-4 border-b border-border bg-card/80 backdrop-blur-sm px-4">
          <div className="lg:hidden flex items-center gap-4">
            <MobileSidebar />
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
