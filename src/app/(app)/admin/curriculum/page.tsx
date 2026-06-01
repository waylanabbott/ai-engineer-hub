import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminCurriculumClient } from "./admin-curriculum-client";

export const metadata: Metadata = { title: "Requirements — Progress Hub" };

export default async function AdminCurriculumPage() {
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

  const { data: requirements } = await supabase
    .from("requirements")
    .select("*")
    .order("level")
    .order("display_order");

  return <AdminCurriculumClient requirements={requirements ?? []} />;
}
