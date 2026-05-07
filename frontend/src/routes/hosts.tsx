import { createFileRoute } from "@tanstack/react-router";
import { Server } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { fetchHosts } from "@/lib/api";
import { Header } from "@/components/dashboard/Header";
import { LoadingView, ErrorView, EmptyView } from "@/components/dashboard/StateView";

export const Route = createFileRoute("/hosts")({
  component: HostsPage,
  head: () => ({ meta: [{ title: "Hosts · Visiblaze Security" }] }),
});

function HostsPage() {
  const { data, loading, error } = useApi(fetchHosts);

  return (
    <>
      <Header title="Hosts" subtitle="Monitored Linux machines" />
      <main className="flex-1 px-4 md:px-8 py-6 overflow-auto">
        {loading && !data ? (
          <LoadingView />
        ) : error ? (
          <ErrorView message={error} />
        ) : !data || data.length === 0 ? (
          <EmptyView label="No hosts reported yet" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.map((h) => (
              <div key={h.Hostname} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    <Server className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium truncate">{h.Hostname}</div>
                    <div className="text-xs text-muted-foreground truncate">{h.OSInfo}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}