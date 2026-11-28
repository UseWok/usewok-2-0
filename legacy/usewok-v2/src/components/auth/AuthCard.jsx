import React from "react";
import { cn } from "@/lib/utils";

/** Shared account card — identical geometry on every auth page. */
export function AuthCard({ children, className }) {
  return (
    <section
      className={cn(
        "w-full max-w-[384px] rounded-[10px] border border-[#e6e2dc] bg-white px-6 py-10 shadow-[0_14px_44px_rgba(0,0,0,0.055)] sm:px-7 sm:py-11",
        className,
      )}
    >
      {children}
    </section>
  );
}

/** Wordmark + title (+ optional one-line subtitle). Text only, no logo. */
export function AuthHeading({ title, subtitle }) {
  return (
    <div className="text-center">
      <div translate="no" className="notranslate text-[22px] font-semibold tracking-[-0.025em] text-[#111]">UseWok</div>
      <h1 className="mt-7 text-[24px] font-semibold tracking-[-0.025em] text-[#111]">{title}</h1>
      {subtitle ? (
        <p className="mx-auto mt-2 max-w-[280px] text-[13.5px] leading-[1.5] text-[#797570]">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

export default AuthCard;
