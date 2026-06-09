import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { exchangeCodeForToken, fetchGitHubUser } from "@/lib/github";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const savedState = request.cookies.get("github_oauth_state")?.value;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  if (!code || !state || state !== savedState) {
    return NextResponse.redirect(`${siteUrl}/settings?github=error&reason=invalid_state`);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${siteUrl}/login`);
  }

  try {
    const accessToken = await exchangeCodeForToken(code);
    const ghUser = await fetchGitHubUser(accessToken);

    const { error } = await supabase.from("github_connections").upsert(
      {
        user_id: user.id,
        github_user_id: ghUser.id,
        github_username: ghUser.login,
        access_token: accessToken,
        avatar_url: ghUser.avatar_url,
        connected_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (error) throw error;

    const response = NextResponse.redirect(`${siteUrl}/settings?github=connected`);
    response.cookies.delete("github_oauth_state");
    return response;
  } catch (err) {
    console.error("GitHub OAuth error:", err);
    return NextResponse.redirect(`${siteUrl}/settings?github=error`);
  }
}
