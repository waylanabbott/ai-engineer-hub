import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { ArrowRight, BookOpen, Hammer, Megaphone, Settings, GraduationCap, ClipboardCheck, FolderKanban } from "lucide-react";

export const metadata: Metadata = {
  title: {
    absolute: "David AI — Progress Hub",
  },
  description:
    "Track your AI Engineer curriculum from Intern to Senior. Courses, projects, audits, and presentations.",
};

export default async function LandingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isLoggedIn = !!user;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Image src="/david-logo.png" alt="David AI" width={28} height={28} className="rounded-lg" />
            <span className="font-heading text-sm font-bold tracking-tight">Progress Hub</span>
          </div>
          <Link
            href={isLoggedIn ? "/curriculum" : "/login"}
            className="inline-flex items-center gap-2 rounded-lg bg-david-red px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-david-red-light"
          >
            {isLoggedIn ? "Go to Dashboard" : "Sign in"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-dot-pattern opacity-40" />
        <div className="absolute top-20 left-1/4 h-[400px] w-[400px] rounded-full bg-[oklch(0.50_0.20_25/0.06)] blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[300px] w-[300px] rounded-full bg-[oklch(0.50_0.20_25/0.04)] blur-[100px]" />

        <div className="relative mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-david-red mb-6">
            David AI Engineering Program
          </p>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
            Track your path from<br />
            <span className="font-heading italic text-david-red">intern to engineer.</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto mb-10">
            Curriculum, projects, audits, and presentations — one place to prove
            you can build production AI systems. Not theory. Proof.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href={isLoggedIn ? "/curriculum" : "/login"}
              className="inline-flex items-center gap-2 rounded-lg bg-david-red px-6 py-3 text-sm font-medium text-white shadow-lg shadow-david-red/20 transition-all hover:bg-david-red-light hover:-translate-y-px"
            >
              {isLoggedIn ? "Continue where you left off" : "Get started"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Tracks */}
      <section className="py-24 px-6 border-t border-border/50">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground mb-3 text-center">
            Four tracks
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-center mb-16">
            Every requirement traces<br />
            <span className="font-heading italic text-david-red">back to one.</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: BookOpen, label: "Learn", desc: "Anthropic Academy, NVIDIA DLI, and hands-on courses that build real understanding." },
              { icon: Hammer, label: "Build", desc: "Ship projects with auth, RLS, CI/CD, and live deploys. Not tutorials — products." },
              { icon: Megaphone, label: "Deliver", desc: "Client audits, lead generation, and presentations that prove business impact." },
              { icon: Settings, label: "Operate", desc: "Prompt engineering, chain architecture, internal docs, and production ops." },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="glass-card rounded-xl p-6 transition-all hover:shadow-lg hover:shadow-black/5 hover:-translate-y-px">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-david-red/10 mb-4">
                  <Icon className="h-5 w-5 text-david-red" />
                </div>
                <h3 className="text-sm font-semibold mb-2">{label}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Levels */}
      <section className="py-24 px-6 border-t border-border/50">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground mb-3 text-center">
            Three levels
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-center mb-16">
            Clear milestones,<br />
            <span className="font-heading italic text-david-red">earned titles.</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { level: "I", title: "AI Intern I", desc: "Complete foundational courses, build your first project with auth and RLS, shadow your first audit." },
              { level: "II", title: "AI Intern II", desc: "Advanced certifications, multi-project portfolio, co-led audits, and your first client presentation." },
              { level: "III", title: "Junior AI Engineer I", desc: "Solo audits, self-sourced leads, prompt chain architecture, and a Level 3 presentation to leadership." },
            ].map(({ level, title, desc }) => (
              <div key={level} className="glass-card rounded-xl p-8 text-center transition-all hover:shadow-lg hover:shadow-black/5">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-david-red/30 mb-5">
                  <span className="font-heading text-2xl font-bold text-david-red">{level}</span>
                </div>
                <h3 className="text-base font-semibold mb-2">{title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 border-t border-border/50">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground mb-3 text-center">
            Everything you need
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-center mb-16">
            Built for<br />
            <span className="font-heading italic text-david-red">the work.</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: GraduationCap, label: "Curriculum Tracker", desc: "Every requirement across all levels and tracks. Mark complete, upload proof, track progress." },
              { icon: FolderKanban, label: "Project Portfolio", desc: "Catalog your builds with live URLs, GitHub links, and verification metadata." },
              { icon: ClipboardCheck, label: "Audit Pipeline", desc: "Shadow, co-led, and solo audits. Track findings, draft reports, deliver to clients." },
              { icon: Megaphone, label: "Lead Generation", desc: "Source, contact, qualify, and close. Full pipeline from prospect to engagement." },
              { icon: BookOpen, label: "Prompt Library", desc: "Store, iterate, and improve prompts. AI-powered suggestions to sharpen your craft." },
              { icon: Settings, label: "Admin Review", desc: "Team overview, submission review, and requirement management for program leads." },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="group flex items-start gap-4 rounded-xl p-5 transition-colors hover:bg-card">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-david-red/10 shrink-0 mt-0.5">
                  <Icon className="h-4 w-4 text-david-red" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold mb-1">{label}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 border-t border-border/50">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-4">
            <span className="font-heading italic text-david-red">Pick up the stone.</span>
          </h2>
          <p className="text-muted-foreground mb-8">
            The curriculum is set. The requirements are clear. Start proving it.
          </p>
          <Link
            href={isLoggedIn ? "/curriculum" : "/login"}
            className="inline-flex items-center gap-2 rounded-lg bg-david-red px-6 py-3 text-sm font-medium text-white shadow-lg shadow-david-red/20 transition-all hover:bg-david-red-light hover:-translate-y-px"
          >
            {isLoggedIn ? "Back to work" : "Sign in to start"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Image src="/david-logo.png" alt="David AI" width={20} height={20} className="rounded-md" />
            <span className="text-xs text-muted-foreground">David AI</span>
          </div>
          <p className="text-xs text-muted-foreground/50">
            Studio David &middot; Provo, Utah
          </p>
        </div>
      </footer>
    </div>
  );
}
