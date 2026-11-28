import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/coming-soon")({
  head: () => ({ meta: [{ title: "Coming soon — UseWok" }, { name: "robots", content: "noindex" }] }),
  component: ComingSoon,
});

function ComingSoon() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#0b0b0f] px-6 text-center text-white">
      <div className="flex max-w-md flex-col items-center gap-5">
        <img src="/logo.png" alt="UseWok" className="h-14 w-14 rounded-2xl" />
        <h1 className="text-3xl font-semibold tracking-tight">Coming very soon</h1>
        <p className="text-base text-white/60">Your account is ready. UseWok opens its doors very soon — we'll let you know by email.</p>
      </div>
    </main>
  );
}
