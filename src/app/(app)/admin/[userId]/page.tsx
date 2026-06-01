import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { AdminEngineerView } from "./admin-engineer-view";
import type { Tables } from "@/lib/supabase/types";

export const metadata: Metadata = { title: "Engineer — Progress Hub" };

export default async function AdminEngineerPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: adminProfile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", user.id)
    .single();

  const hasAdmin =
    adminProfile?.role === "admin" ||
    adminProfile?.email?.endsWith("@getdavid.ai");
  if (!hasAdmin) redirect("/");

  const { data: engineer } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (!engineer) notFound();

  const { data: requirements } = await supabase
    .from("requirements")
    .select("*")
    .order("level")
    .order("display_order");

  const { data: submissions } = await supabase
    .from("submissions")
    .select("*")
    .eq("user_id", userId)
    .eq("is_current", true);

  return (
    <AdminEngineerView
      engineer={engineer}
      requirements={(requirements ?? []) as Tables<"requirements">[]}
      submissions={(submissions ?? []) as Tables<"submissions">[]}
    />
  );
}
