import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { fetchPackages } from "@/lib/api";
import { Header } from "@/components/dashboard/Header";
import { LoadingView, ErrorView, EmptyView } from "@/components/dashboard/StateView";

export const Route = createFileRoute("/packages")({
  component: PackagesPage,
  head: () => ({ meta: [{ title: "Packages · Visiblaze Security" }] }),
});

const PAGE_SIZE = 25;

function PackagesPage() {
  const { data, loading, error } = useApi(fetchPackages);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data ?? [];
    return (data ?? []).filter((p) =>
      [p.Hostname, p.Name, p.Version, p.Status].some((v) => v?.toLowerCase().includes(q)),
    );
  }, [data, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <>
      <Header title="Packages" subtitle="Installed packages across hosts" />
      <main className="flex-1 px-4 md:px-8 py-6 overflow-auto">
        <div className="mb-4 flex items-center gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder="Search by host, package, version, status…"
              className="w-full rounded-md border border-border bg-input/40 pl-9 pr-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="text-xs text-muted-foreground">{filtered.length} results</div>
        </div>

        {loading && !data ? (
          <LoadingView />
        ) : error ? (
          <ErrorView message={error} />
        ) : pageRows.length === 0 ? (
          <EmptyView label="No packages match your search" />
        ) : (
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left font-medium px-4 py-3">Hostname</th>
                    <th className="text-left font-medium px-4 py-3">Package</th>
                    <th className="text-left font-medium px-4 py-3">Version</th>
                    <th className="text-left font-medium px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((p, i) => (
                    <tr key={`${p.Hostname}-${p.Name}-${i}`} className="border-t border-border">
                      <td className="px-4 py-2.5 text-muted-foreground">{p.Hostname}</td>
                      <td className="px-4 py-2.5 font-medium">{p.Name}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{p.Version}</td>
                      <td className="px-4 py-2.5"><code className="text-xs">{p.Status}</code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-4 py-3 border-t border-border text-xs text-muted-foreground">
              <div>Page {currentPage} of {totalPages}</div>
              <div className="flex gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="rounded-md border border-border px-3 py-1 disabled:opacity-40 hover:bg-accent/40">Prev</button>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="rounded-md border border-border px-3 py-1 disabled:opacity-40 hover:bg-accent/40">Next</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}