import React from "react";
import SeoHead from "@/components/blog/SeoHead";

export default function PageNotFound() {
  return (
    <>
      <SeoHead robots="noindex, follow" />
      <main className="grid min-h-[100svh] place-items-center bg-background text-foreground">
        <div className="flex items-center">
          <h1 className="m-0 pr-6 text-2xl font-medium leading-[49px]" style={{ borderRight: "1px solid hsl(var(--border))" }}>404</h1>
          <p className="m-0 pl-6 text-sm">This page could not be found.</p>
        </div>
      </main>
    </>
  );
}
