import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { UserPlus } from "lucide-react";
import { InvitesClient } from "./invites-client";

export const metadata: Metadata = { title: "Invites" };

export default async function AdminInvitesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", user.id)
    .single();

  const hasAdmin =
    profile?.role === "admin" || profile?.email?.endsWith("@getdavid.ai");
  if (!hasAdmin) redirect("/");

  const { data: invites } = await supabase
    .from("invites")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-david-red/10">
            <UserPlus className="h-5 w-5 text-david-red" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Invites</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Invite new engineers to the Progress Hub
            </p>
          </div>
        </div>
      </div>

      <InvitesClient invites={invites ?? []} />
    </div>
  );
}
