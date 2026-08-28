"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { Loader2, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { validateInvite, acceptInvite } from "@/lib/actions/invites";
import { createClient } from "@/lib/supabase/client";

function BrandingPanel() {
  return (
    <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[oklch(0.05_0.005_260)] items-center justify-center">
      <div className="absolute top-1/4 -left-20 h-[500px] w-[500px] rounded-full bg-[oklch(0.50_0.20_25/0.08)] blur-[120px]" />
      <div className="absolute bottom-1/4 right-0 h-[400px] w-[400px] rounded-full bg-[oklch(0.50_0.20_25/0.05)] blur-[120px]" />
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "radial-gradient(circle, oklch(0.4 0.005 260 / 40%) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div className="relative z-10 max-w-md px-12">
        <Image
          src="/david-logo.png"
          alt="David"
          width={56}
          height={56}
          className="rounded-2xl shadow-2xl mb-8"
        />
        <h1 className="font-heading text-4xl font-bold tracking-tight text-white mb-2">
          Progress Hub
        </h1>
        <p className="font-heading italic text-lg text-david-red mb-6">
          Calm. Focused. Already decided.
        </p>
        <p className="text-base text-white/50 leading-relaxed mb-8">
          Track your AI Engineer curriculum from Intern to Senior. Courses,
          projects, audits, and presentations — all in one place.
        </p>
        <div className="space-y-3">
          {[
            "Anthropic Academy & NVIDIA DLI courses",
            "Project portfolio with live deploys",
            "Audit tracking & lead pipeline",
          ].map((item) => (
            <div
              key={item}
              className="flex items-center gap-3 text-sm text-white/40"
            >
              <div className="h-1.5 w-1.5 rounded-full bg-david-red" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SignupClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [inviteData, setInviteData] = useState<{
    email: string;
    role: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!token) {
      setError("No invite token provided");
      setLoading(false);
      return;
    }

    validateInvite(token).then((result) => {
      if (!result.valid) {
        setError(result.error || "Invalid invite");
      } else if (result.invite) {
        setInviteData(result.invite);
      }
      setLoading(false);
    });
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;

    setSubmitting(true);
    setMessage(null);

    const result = await acceptInvite(token, displayName, password);

    if (result.error) {
      setMessage({ type: "error", text: result.error });
      setSubmitting(false);
      return;
    }

    // Sign in the user with their new credentials
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: inviteData!.email,
      password,
    });

    if (signInError) {
      setMessage({
        type: "success",
        text: "Account created! Redirecting to login...",
      });
      setTimeout(() => router.push("/login"), 2000);
    } else {
      router.push("/curriculum");
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="relative min-h-screen flex">
        <BrandingPanel />
        <div className="flex flex-1 items-center justify-center p-8 bg-background">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  // Invalid/missing token
  if (error || !inviteData) {
    return (
      <div className="relative min-h-screen flex">
        <BrandingPanel />
        <div className="flex flex-1 items-center justify-center p-8 bg-background">
          <div className="w-full max-w-sm text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 mx-auto mb-4">
              <XCircle className="h-8 w-8 text-destructive" />
            </div>
            <h2 className="font-heading text-2xl font-bold tracking-tight mb-2">
              Invalid Invite
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              {error || "This invite link is invalid or has expired."}
            </p>
            <Button
              variant="ghost"
              className="text-sm"
              onClick={() => router.push("/login")}
            >
              Go to login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Signup form
  return (
    <div className="relative min-h-screen flex">
      <BrandingPanel />

      {/* Right panel — signup form */}
      <div className="flex flex-1 items-center justify-center p-8 bg-background">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <Image
              src="/david-logo.png"
              alt="David"
              width={40}
              height={40}
              className="rounded-xl shadow-lg"
            />
            <span className="font-heading text-lg font-bold tracking-tight">
              Progress Hub
            </span>
          </div>

          <div className="mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-status-approved/10 mb-4">
              <CheckCircle2 className="h-5 w-5 text-status-approved" />
            </div>
            <h2 className="font-heading text-2xl font-bold tracking-tight">
              You&apos;ve been invited
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Join the <span className="text-david-red font-medium">David AI</span>{" "}
              Progress Hub
            </p>
          </div>

          <div className="glass-card rounded-xl p-3 mb-6">
            <p className="text-xs text-muted-foreground">Signing up as</p>
            <p className="text-sm font-medium">{inviteData.email}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="display-name"
                className="text-xs font-medium uppercase tracking-widest text-muted-foreground"
              >
                Display name
              </label>
              <Input
                id="display-name"
                type="text"
                placeholder="Your name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-xs font-medium uppercase tracking-widest text-muted-foreground"
              >
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="h-11"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 gap-2 bg-david-red hover:bg-david-red-light text-white shadow-lg shadow-david-red/20 transition-all"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {message && (
            <div
              className={`mt-4 rounded-lg p-3 text-sm text-center ${
                message.type === "error"
                  ? "bg-destructive/10 text-destructive"
                  : "bg-status-approved/10 text-status-approved"
              }`}
            >
              {message.text}
            </div>
          )}

          <p className="mt-6 text-center text-xs text-muted-foreground/60">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => router.push("/login")}
              className="text-muted-foreground hover:text-foreground transition-colors underline"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
