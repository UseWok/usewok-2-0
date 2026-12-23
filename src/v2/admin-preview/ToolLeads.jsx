import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download } from "lucide-react";
import { listLeads } from "@/lib/tool-leads";
import { TOOL_BY_ID } from "@/lib/free-tools";
import { Button } from "@/components/ui/button";

const day = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const toolName = (id) => TOOL_BY_ID[id]?.name || id;
// a cell starting with = + - or @ would run as a formula in a spreadsheet
const cell = (v) => `"${String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;

/** The emails visitors left on the free tools to unlock more checks. */
export default function ToolLeads() {
  const load = useServerFn(listLeads), [exporting, setExporting] = useState(false);
  const q = useInfiniteQuery({ queryKey: ["tool-leads"], queryFn: ({ pageParam }) => load({ data: { cursor: pageParam } }), initialPageParam: undefined, getNextPageParam: (p) => p.next || undefined, retry: false });
  const rows = q.data?.pages.flatMap((p) => p.items) || [], total = q.data?.pages[0].total || 0;
  const download = async () => {
    setExporting(true);
    try {
      const all = [];
      let cursor;
      do { const p = await load({ data: { cursor, limit: 500 } }); all.push(...p.items); cursor = p.next || undefined; } while (cursor);
      const csv = [["Email", "Tool", "Searched", "Country", "Date"], ...all.map((r) => [r.email, toolName(r.tool), r.searched, r.country, r.created_date])].map((r) => r.map(cell).join(",")).join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = "free-tool-emails.csv";
      a.click();
      URL.revokeObjectURL(a.href);
    } finally { setExporting(false); }
  };
  return (
    <div className="grid min-w-0 gap-5 text-sm">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Email leads {total > 0 && <span className="text-muted-foreground">{total}</span>}</h1>
        {total > 0 && <Button variant="outline" onClick={download} disabled={exporting}><Download aria-hidden="true" />{exporting ? "Exporting…" : "Export CSV"}</Button>}
      </header>
      {q.isPending ? <p>Loading…</p> : q.isError ? <p role="alert">{q.error.message} <button className="underline" onClick={() => q.refetch()}>Retry</button></p>
        : !rows.length ? <p className="rounded-xl border p-6 text-center text-muted-foreground">No email yet. Addresses left on the free tools appear here.</p>
        : <div className="overflow-x-auto rounded-xl border"><table className="w-full text-left">
          <thead className="text-muted-foreground"><tr>{["Email", "Tool", "Searched", "Country", "Date"].map((h) => <th key={h} className="whitespace-nowrap px-4 py-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id} className="border-t"><td className="px-4 py-3 font-medium">{r.email}</td><td className="whitespace-nowrap px-4 py-3">{toolName(r.tool)}</td><td className="max-w-56 truncate px-4 py-3" title={r.searched}>{r.searched}</td><td className="px-4 py-3">{r.country}</td><td className="whitespace-nowrap px-4 py-3">{day(r.created_date)}</td></tr>)}</tbody>
        </table></div>}
      {q.hasNextPage && <Button variant="outline" onClick={() => q.fetchNextPage()} disabled={q.isFetchingNextPage}>Load more</Button>}
    </div>
  );
}