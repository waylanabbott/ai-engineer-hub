import { Suspense } from "react";
import type { Metadata } from "next";
import { SignupClient } from "./signup-client";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Sign up",
};

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <SignupClient />
    </Suspense>
  );
}
