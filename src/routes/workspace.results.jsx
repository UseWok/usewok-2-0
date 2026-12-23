import { Outlet, createFileRoute } from "@tanstack/react-router";
import ResultsTabs from "@/components/results/ResultsTabs";
import marketCss from "@/styles/market.css?url";
import resultsCss from "@/styles/results.css?url";
import heroCss from "@/styles/results-hero.css?url";
import libraryCss from "@/styles/content-library.css?url";
import dfCss from "@/styles/results-df.css?url";

const DM_SANS = "https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap";

export const Route = createFileRoute("/workspace/results")({
  validateSearch: (s) => ({ days: Number(s.days) === 7 ? 7 : Number(s.days) === 90 ? 90 : undefined }),
  head: () => ({
    links: [
      { rel: "stylesheet", href: DM_SANS },
      { rel: "stylesheet", href: marketCss }, { rel: "stylesheet", href: resultsCss }, { rel: "stylesheet", href: heroCss },
      { rel: "stylesheet", href: libraryCss }, { rel: "stylesheet", href: dfCss },
    ],
  }),
  component: () => (
    <div className="mk rs">
      <h1 className="sr-only">Results</h1>
      <ResultsTabs />
      <Outlet />
    </div>
  ),
});