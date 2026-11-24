import React from "react";
import { cn } from "@/lib/utils";

/** Neutral shell shared by every account page. No gradient, no accent. */
export function AuthShell({ children, className }) {
  return (
    <main
      className={cn(
        "min-h-[100svh] w-full bg-[#faf9f7] px-5 py-8 sm:px-6 sm:py-10 md:px-8",
        className,
      )}
      style={{ fontFamily: "var(--uw-font-primary, Inter, system-ui, sans-serif)" }}
    >
      <div className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[1180px] items-center justify-center">
        {children}
      </div>
    </main>
  );
}

export default AuthShell;
