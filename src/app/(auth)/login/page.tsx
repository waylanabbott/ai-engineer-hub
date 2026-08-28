"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { Loader2, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [usePassword, setUsePassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const router = useRouter();

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/callback`,
      },
    });

    if (error) {
      setMessage({ type: "error", text: error.message });
    } else {
      setMessage({
        type: "success",
        text: "Check your email for the magic link!",
      });
    }
    setLoading(false);
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage({ type: "error", text: error.message });
    } else {
      router.push("/curriculum");
    }
    setLoading(false);
  }

  return (
    <div className="relative min-h-screen flex">
      {/* Left panel — branding */}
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
            Track your AI Engineer curriculum from Intern to Senior. Courses, projects, audits, and presentations — all in one place.
          </p>
          <div className="space-y-3">
            {[
              "Anthropic Academy & NVIDIA DLI courses",
              "Project portfolio with live deploys",
              "Audit tracking & lead pipeline",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-white/40">
                <div className="h-1.5 w-1.5 rounded-full bg-david-red" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — login form */}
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

          <div className="mb-8">
            <h2 className="font-heading text-2xl font-bold tracking-tight">Welcome back</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Sign in to continue
            </p>
          </div>

          <form
            onSubmit={usePassword ? handlePasswordLogin : handleMagicLink}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-xs font-medium uppercase tracking-widest text-muted-foreground"
              >
                Email address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11"
              />
            </div>

            {usePassword && (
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
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11"
                />
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-11 gap-2 bg-david-red hover:bg-david-red-light text-white shadow-lg shadow-david-red/20 transition-all"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {usePassword ? "Signing in..." : "Sending..."}
                </>
              ) : (
                <>
                  {usePassword ? "Sign in" : "Send magic link"}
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

          <button
            type="button"
            onClick={() => {
              setUsePassword(!usePassword);
              setMessage(null);
            }}
            className="mt-4 w-full text-center text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors"
          >
            {usePassword
              ? "Use magic link instead"
              : "Sign in with password"}
          </button>
        </div>
      </div>
    </div>
  );
}
