"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function upsertPresentation(
  level: number,
  data: { status?: string; outline_md?: string; delivered_date?: string; feedback?: string }
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase.from("presentations").upsert(
    {
      user_id: user.id,
      level,
      ...data,
    },
    { onConflict: "user_id,level" }
  );

  if (error) throw new Error(error.message);

  revalidatePath("/presentations");
  revalidatePath(`/presentations/${level}`);
}
