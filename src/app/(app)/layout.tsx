import { Sidebar, MobileSidebar } from "@/components/shared/Sidebar";
import { AdminToggle } from "@/components/shared/AdminToggle";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="h-[3px] w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 shrink-0" />
        <header className="flex h-14 items-center gap-4 border-b bg-card/80 backdrop-blur-sm px-4">
          <div className="lg:hidden flex items-center gap-4">
            <MobileSidebar />
            <span className="text-sm font-semibold">Progress Hub</span>
          </div>
          <div className="ml-auto">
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
