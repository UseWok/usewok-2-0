import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { signInWithProvider } from "@/lib/authMfaFlow";
import { safeReturnTo } from "@/lib/authReturnTo";

// The sign-up page's "Connect with Google" goes straight to Google from here: no sign-in screen is shown.
export const Route = createFileRoute("/continue-google")({
  ssr: false,
  head: () => ({ meta: [{ title: "Connecting with Google | UseWok" }, { name: "robots", content: "noindex" }] }),
  component: ContinueGoogle,
});

function ContinueGoogle() {
  const [error, setError] = useState("");
  useEffect(() => {
    const to = safeReturnTo();
    signInWithProvider("google", to === "/" ? "/onboarding" : to).catch((e) => setError(e?.message || "Google sign-in failed."));
  }, []);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6 text-center text-sm text-muted-foreground">
      {error ? (
        <p>
          {error} <a className="underline" href="/signup">Back to sign up</a>
        </p>
      ) : null}
    </div>
  );
}