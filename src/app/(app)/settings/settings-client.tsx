"use client";

import { useState, useTransition, useCallback } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { updateProfile, changePassword } from "@/lib/actions/settings";
import {
  User,
  Camera,
  Lock,
  Check,
  X,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
  RefreshCw,
  Unlink,
} from "lucide-react";
import { GitHubIcon } from "@/components/icons/GitHubIcon";
import { toast } from "sonner";
import type { Tables } from "@/lib/supabase/types";

type PasswordStrength = {
  score: number;
  label: string;
  color: string;
  checks: { label: string; met: boolean }[];
};

function evaluatePassword(pw: string): PasswordStrength {
  const checks = [
    { label: "At least 8 characters", met: pw.length >= 8 },
    { label: "Uppercase letter", met: /[A-Z]/.test(pw) },
    { label: "Lowercase letter", met: /[a-z]/.test(pw) },
    { label: "Number", met: /[0-9]/.test(pw) },
    { label: "Special character (!@#$%^&*)", met: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pw) },
  ];
  const score = checks.filter((c) => c.met).length;

  if (score <= 2) return { score, label: "Weak", color: "bg-destructive", checks };
  if (score === 3) return { score, label: "Fair", color: "bg-status-submitted", checks };
  if (score === 4) return { score, label: "Strong", color: "bg-primary", checks };
  return { score, label: "Very strong", color: "bg-status-approved", checks };
}

type GitHubConnection = {
  github_username: string;
  avatar_url: string | null;
  connected_at: string;
  last_synced_at: string | null;
} | null;

export function SettingsClient({
  profile,
  email,
  githubConnection,
  githubRepoCount,
}: {
  profile: Tables<"profiles">;
  email: string;
  githubConnection: GitHubConnection;
  githubRepoCount: number;
}) {
  const [displayName, setDisplayName] = useState(profile.display_name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [profilePending, startProfileTransition] = useTransition();

  const [syncing, setSyncing] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwPending, startPwTransition] = useTransition();

  const strength = evaluatePassword(newPw);
  const passwordsMatch = newPw === confirmPw && confirmPw.length > 0;
  const canSubmitPassword =
    currentPw.length > 0 &&
    strength.score >= 4 &&
    passwordsMatch;

  const uploadAvatar = useCallback(async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", "avatars");

      const res = await fetch("/api/upload/avatar", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }

      const { publicUrl } = await res.json();
      setAvatarUrl(publicUrl);
      toast.success("Avatar uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }, []);

  function handleSaveProfile() {
    const formData = new FormData();
    formData.set("displayName", displayName);
    formData.set("avatarUrl", avatarUrl);

    startProfileTransition(async () => {
      try {
        await updateProfile(formData);
        toast.success("Profile updated");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update");
      }
    });
  }

  function handleChangePassword() {
    if (!canSubmitPassword) return;

    startPwTransition(async () => {
      try {
        await changePassword(currentPw, newPw);
        toast.success("Password changed successfully");
        setCurrentPw("");
        setNewPw("");
        setConfirmPw("");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to change password");
      }
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your profile and security
        </p>
      </div>

      {/* Profile Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4" />
            Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-6">
            <div className="relative group">
              <div className="h-20 w-20 rounded-full overflow-hidden bg-david-red flex items-center justify-center text-white text-2xl font-bold shrink-0">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt="Avatar"
                    width={80}
                    height={80}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (displayName || email)?.[0]?.toUpperCase() ?? "?"
                )}
              </div>
              <label className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                {uploading ? (
                  <Loader2 className="h-5 w-5 text-white animate-spin" />
                ) : (
                  <Camera className="h-5 w-5 text-white" />
                )}
                <input
                  type="file"
                  className="hidden"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) uploadAvatar(file);
                  }}
                  disabled={uploading}
                />
              </label>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Profile photo</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                PNG, JPG, or WebP. Max 2MB.
              </p>
            </div>
          </div>

          {/* Display Name */}
          <div className="space-y-2">
            <Label htmlFor="displayName" className="text-xs">
              Display name
            </Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name"
              className="max-w-sm"
            />
          </div>

          {/* Email (read-only) */}
          <div className="space-y-2">
            <Label className="text-xs">Email</Label>
            <Input value={email} disabled className="max-w-sm bg-muted/50" />
            <p className="text-[11px] text-muted-foreground">
              Contact an admin to change your email.
            </p>
          </div>

          <Button
            onClick={handleSaveProfile}
            disabled={profilePending}
            size="sm"
          >
            {profilePending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save profile"
            )}
          </Button>
        </CardContent>
      </Card>

      {/* GitHub Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <GitHubIcon className="h-4 w-4" />
            GitHub
          </CardTitle>
        </CardHeader>
        <CardContent>
          {githubConnection ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                {githubConnection.avatar_url && (
                  <img
                    src={githubConnection.avatar_url}
                    alt=""
                    className="h-10 w-10 rounded-full"
                  />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    @{githubConnection.github_username}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {githubRepoCount} repos synced
                    {githubConnection.last_synced_at && (
                      <> &middot; Last synced {new Date(githubConnection.last_synced_at).toLocaleDateString()}</>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={syncing}
                  onClick={async () => {
                    setSyncing(true);
                    try {
                      const res = await fetch("/api/github/sync", { method: "POST" });
                      if (!res.ok) throw new Error("Sync failed");
                      const data = await res.json();
                      toast.success(`Synced ${data.synced} repos`);
                      window.location.reload();
                    } catch {
                      toast.error("Sync failed");
                    } finally {
                      setSyncing(false);
                    }
                  }}
                >
                  {syncing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="mr-2 h-4 w-4" />
                  )}
                  {syncing ? "Syncing..." : "Sync now"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  disabled={disconnecting}
                  onClick={async () => {
                    if (!confirm("Disconnect GitHub? This removes all synced repos and matches.")) return;
                    setDisconnecting(true);
                    try {
                      await fetch("/api/github/disconnect", { method: "POST" });
                      toast.success("GitHub disconnected");
                      window.location.reload();
                    } catch {
                      toast.error("Failed to disconnect");
                    } finally {
                      setDisconnecting(false);
                    }
                  }}
                >
                  <Unlink className="mr-2 h-4 w-4" />
                  Disconnect
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Connect your GitHub to automatically import projects and match them against curriculum requirements.
              </p>
              <Button
                size="sm"
                onClick={() => {
                  window.location.href = "/api/github/connect";
                }}
              >
                <GitHubIcon className="mr-2 h-4 w-4" />
                Connect GitHub
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Lock className="h-4 w-4" />
            Change password
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Current password */}
          <div className="space-y-2">
            <Label htmlFor="currentPw" className="text-xs">
              Current password
            </Label>
            <div className="relative max-w-sm">
              <Input
                id="currentPw"
                type={showCurrentPw ? "text" : "password"}
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                placeholder="Enter current password"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPw(!showCurrentPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showCurrentPw ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* New password */}
          <div className="space-y-2">
            <Label htmlFor="newPw" className="text-xs">
              New password
            </Label>
            <div className="relative max-w-sm">
              <Input
                id="newPw"
                type={showNewPw ? "text" : "password"}
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="Enter new password"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowNewPw(!showNewPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showNewPw ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Strength meter */}
            {newPw.length > 0 && (
              <div className="max-w-sm space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${strength.color}`}
                      style={{ width: `${(strength.score / 5) * 100}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      strength.score <= 2
                        ? "text-destructive"
                        : strength.score === 3
                          ? "text-status-submitted"
                          : strength.score === 4
                            ? "text-primary"
                            : "text-status-approved"
                    }`}
                  >
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {strength.checks.map((check) => (
                    <div
                      key={check.label}
                      className="flex items-center gap-1.5 text-[11px]"
                    >
                      {check.met ? (
                        <Check className="h-3 w-3 text-status-approved shrink-0" />
                      ) : (
                        <X className="h-3 w-3 text-muted-foreground/40 shrink-0" />
                      )}
                      <span
                        className={
                          check.met
                            ? "text-foreground"
                            : "text-muted-foreground/60"
                        }
                      >
                        {check.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Confirm password */}
          <div className="space-y-2">
            <Label htmlFor="confirmPw" className="text-xs">
              Confirm new password
            </Label>
            <Input
              id="confirmPw"
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              placeholder="Confirm new password"
              className="max-w-sm"
            />
            {confirmPw.length > 0 && !passwordsMatch && (
              <p className="text-[11px] text-destructive flex items-center gap-1">
                <X className="h-3 w-3" />
                Passwords don&apos;t match
              </p>
            )}
            {passwordsMatch && (
              <p className="text-[11px] text-status-approved flex items-center gap-1">
                <Check className="h-3 w-3" />
                Passwords match
              </p>
            )}
          </div>

          <Button
            onClick={handleChangePassword}
            disabled={!canSubmitPassword || pwPending}
            size="sm"
            variant={canSubmitPassword ? "default" : "secondary"}
          >
            {pwPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Changing...
              </>
            ) : (
              <>
                <ShieldCheck className="mr-2 h-4 w-4" />
                Change password
              </>
            )}
          </Button>

          {!canSubmitPassword && newPw.length > 0 && (
            <p className="text-[11px] text-muted-foreground">
              Password must be at least Strong (4/5 checks) to submit.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
