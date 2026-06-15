"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", user.id)
    .single();

  const isAdmin =
    profile?.role === "admin" || profile?.email?.endsWith("@getdavid.ai");
  if (!isAdmin) throw new Error("Forbidden");

  return { supabase, user };
}

function generateToken(): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  for (const byte of array) {
    token += chars[byte % chars.length];
  }
  return token;
}

export async function createInvite(email: string, role: string) {
  const { supabase, user } = await requireAdmin();

  const normalizedEmail = email.toLowerCase().trim();
  if (!normalizedEmail || !normalizedEmail.includes("@")) {
    return { error: "Invalid email address" };
  }

  if (role !== "engineer" && role !== "admin") {
    return { error: "Invalid role" };
  }

  // Check if user already exists
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", normalizedEmail)
    .single();

  if (existingProfile) {
    return { error: "A user with this email already exists" };
  }

  const token = generateToken();

  const { error } = await supabase.from("invites").insert({
    email: normalizedEmail,
    invited_by: user.id,
    role,
    token,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "A pending invite already exists for this email" };
    }
    return { error: error.message };
  }

  revalidatePath("/admin/invites");
  return { token };
}

export async function revokeInvite(inviteId: string) {
  const { supabase } = await requireAdmin();

  const { error } = await supabase
    .from("invites")
    .delete()
    .eq("id", inviteId)
    .eq("used", false);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/invites");
  return { success: true };
}

export async function getInvites() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("invites")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return { error: error.message, invites: [] };
  }

  return { invites: data ?? [] };
}

export async function validateInvite(token: string) {
  // Use admin client since the user isn't authenticated yet
  const adminClient = createAdminClient();

  const { data, error } = await adminClient
    .from("invites")
    .select("*")
    .eq("token", token)
    .eq("used", false)
    .single();

  if (error || !data) {
    return { valid: false, error: "Invalid or expired invite" };
  }

  if (new Date(data.expires_at) < new Date()) {
    return { valid: false, error: "This invite has expired" };
  }

  return {
    valid: true,
    invite: {
      id: data.id,
      email: data.email,
      role: data.role,
    },
  };
}

export async function acceptInvite(
  token: string,
  displayName: string,
  password: string
) {
  const adminClient = createAdminClient();

  // Validate the invite
  const { data: invite, error: fetchError } = await adminClient
    .from("invites")
    .select("*")
    .eq("token", token)
    .eq("used", false)
    .single();

  if (fetchError || !invite) {
    return { error: "Invalid or expired invite" };
  }

  if (new Date(invite.expires_at) < new Date()) {
    return { error: "This invite has expired" };
  }

  if (!displayName.trim()) {
    return { error: "Display name is required" };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters" };
  }

  // Create the auth user via admin API
  const { data: authData, error: authError } =
    await adminClient.auth.admin.createUser({
      email: invite.email,
      password,
      email_confirm: true,
    });

  if (authError) {
    return { error: authError.message };
  }

  // Update the profile with display name and role
  const { error: profileError } = await adminClient
    .from("profiles")
    .update({
      display_name: displayName.trim(),
      role: invite.role,
    })
    .eq("id", authData.user.id);

  if (profileError) {
    // If profile doesn't exist yet (trigger might not have fired), insert it
    await adminClient.from("profiles").upsert({
      id: authData.user.id,
      email: invite.email,
      display_name: displayName.trim(),
      role: invite.role,
    });
  }

  // Mark invite as used
  await adminClient
    .from("invites")
    .update({ used: true })
    .eq("id", invite.id);

  revalidatePath("/admin/invites");
  return { success: true };
}
