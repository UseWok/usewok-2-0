import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getDemand } from "@/lib/market-fns";
import { Bar, Card, Empty } from "@/components/market/parts";

// "2K+", "500+", "1M+" as a number, to compare the topics
const size = (v) => { const m = String(v || "").match(/([\d.,]+)\s*([KM])?/i); return m ? Number(m[1].replace(/,/g, "")) * ({ K: 1e3, M: 1e6 }[m[2]?.toUpperCase()] || 1) : 0; };

// The topics of the market by how much they are searched, the largest first. Loaded on its own, after the rest of the
// page: Google's feed is the slowest read.
export default function DemandCard({ ws, topics }) {
  const fetchDemand = useServerFn(getDemand);
  const q = useQuery({
    queryKey: ["mk-demand", ws, topics], enabled: !!ws, staleTime: 30 * 60e3,
    queryFn: () => fetchDemand({ data: { ws, topics } }),
  });
  const items = (q.data?.items || []).map((d) => ({ ...d, n: size(d.volume) })).sort((a, b) => b.n - a.n);
  const top = Math.max(1, ...items.map((d) => Math.log10(d.n + 1)));
  return (
    <Card title="Search Demand" sub="How much your market's topics are searched">
      {q.isLoading ? <div className="mk-skel-list"><i /><i /><i /></div> : q.isError ? <Empty>Search data is unavailable right now.</Empty> : items.length ? (
        <ul className="mk-dm">
          {items.map((d) => (
            <li key={d.topic} data-none={!d.n || undefined}>
              <span className="mk-dm-t" title={d.topic}>{d.topic}</span>
              <span className="mk-num">{d.volume || "Not measured"}</span>
              <Bar v={Math.log10(d.n + 1)} max={top} />
            </li>
          ))}
        </ul>
      ) : <Empty>No search data for these topics yet.</Empty>}
    </Card>
  );
}