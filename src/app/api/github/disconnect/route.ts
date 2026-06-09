import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Delete matches, repos, and connection (cascade handles repos/matches)
  const { error } = await supabase
    .from("github_connections")
    .delete()
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Also clean up repos and matches explicitly in case cascade doesn't cover it
  await supabase.from("github_requirement_matches").delete().eq("user_id", user.id);
  await supabase.from("github_repos").delete().eq("user_id", user.id);

  return NextResponse.json({ disconnected: true });
}
