import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { completeProviderSignIn } from "@base44/sdk";

// Google returns here; nothing is shown, the visitor goes straight on to onboarding (new account) or the workspace.
export const Route = createFileRoute("/auth/callback")({
  ssr: false,
  head: () => ({ meta: [{ title: "Signing in | UseWok" }, { name: "robots", content: "noindex" }] }),
  component: AuthCallback,
});

function AuthCallback() {
  const [error, setError] = useState("");
  useEffect(() => {
    completeProviderSignIn().catch((e) => setError(e?.message || "Google sign-in failed."));
  }, []);
  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-background p-6 text-center text-sm text-muted-foreground" aria-busy={!error}>
      {error ? (
        <p>
          {error} <a className="underline" href="/login">Back to sign in</a>
        </p>
      ) : null}
    </main>
  );
}
