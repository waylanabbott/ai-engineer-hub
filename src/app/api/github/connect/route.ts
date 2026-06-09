import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { githubAuthUrl } from "@/lib/github";
import { randomBytes } from "crypto";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const state = randomBytes(32).toString("hex");

  // Store state in a short-lived cookie for CSRF protection
  const response = NextResponse.redirect(githubAuthUrl(state));
  response.cookies.set("github_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  return response;
}
