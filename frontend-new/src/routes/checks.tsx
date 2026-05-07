import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { fetchChecks } from "@/lib/api";
import { Header } from "@/components/dashboard/Header";
import { LoadingView, ErrorView, EmptyView } from "@/components/dashboard/StateView";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checks")({
  component: ChecksPage,
  head: () => ({ meta: [{ title: "CIS Checks · Visiblaze Security" }] }),
});

type Filter = "ALL" | "PASS" | "FAIL";

function ChecksPage() {
  const { data, loading, error } = useApi(fetchChecks);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");

  const passCount = data?.filter((c) => c.Status?.toUpperCase() === "PASS").length ?? 0;
  const failCount = data?.filter((c) => c.Status?.toUpperCase() === "FAIL").length ?? 0;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter((c) => {
      if (filter !== "ALL" && c.Status?.toUpperCase() !== filter) return false;
      if (!q) return true;
      return [c.Hostname, c.Name, c.Evidence].some((v) => v?.toLowerCase().includes(q));
    });
  }, [data, query, filter]);

  return (
    <>
      <Header title="CIS Checks" subtitle="Security baseline compliance" />
      <main className="flex-1 px-4 md:px-8 py-6 overflow-auto space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search checks…"
              className="w-full rounded-md border border-border bg-input/40 pl-9 pr-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex gap-1 rounded-md border border-border bg-card p-1 text-xs">
            {(["ALL", "PASS", "FAIL"] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3 py-1 rounded",
                  filter === f ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {f}
                {f === "PASS" && ` (${passCount})`}
                {f === "FAIL" && ` (${failCount})`}
              </button>
            ))}
          </div>
          <div className="text-xs text-muted-foreground ml-auto">{rows.length} results</div>
        </div>

        {loading && !data ? (
          <LoadingView />
        ) : error ? (
          <ErrorView message={error} />
        ) : rows.length === 0 ? (
          <EmptyView label="No checks match your filters" />
        ) : (
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left font-medium px-4 py-3">Hostname</th>
                    <th className="text-left font-medium px-4 py-3">Check</th>
                    <th className="text-left font-medium px-4 py-3">Status</th>
                    <th className="text-left font-medium px-4 py-3">Evidence</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c, i) => (
                    <tr key={`${c.Hostname}-${c.Name}-${i}`} className="border-t border-border">
                      <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">{c.Hostname}</td>
                      <td className="px-4 py-2.5 font-medium">{c.Name}</td>
                      <td className="px-4 py-2.5"><StatusBadge status={c.Status} /></td>
                      <td className="px-4 py-2.5 text-muted-foreground">{c.Evidence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </>
  );
}