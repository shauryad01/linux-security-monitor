import { createFileRoute } from "@tanstack/react-router";
import { Server, Package as PackageIcon, ShieldCheck, CircleCheck, CircleX } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { fetchHosts, fetchPackages, fetchChecks } from "@/lib/api";
import { Header } from "@/components/dashboard/Header";
import { StatCard } from "@/components/dashboard/StatCard";
import { LoadingView, ErrorView } from "@/components/dashboard/StateView";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Overview · Visiblaze Security" },
      { name: "description", content: "Linux security monitoring dashboard overview." },
    ],
  }),
});

function Index() {
  const hosts = useApi(fetchHosts);
  const packages = useApi(fetchPackages);
  const checks = useApi(fetchChecks);

  const passCount = checks.data?.filter((c) => c.Status?.toUpperCase() === "PASS").length ?? 0;
  const failCount = checks.data?.filter((c) => c.Status?.toUpperCase() === "FAIL").length ?? 0;
  const totalChecks = checks.data?.length ?? 0;
  const passRate = totalChecks ? Math.round((passCount / totalChecks) * 100) : 0;

  const anyError = hosts.error || packages.error || checks.error;
  const anyLoading = hosts.loading || packages.loading || checks.loading;

  // Group failing checks per host for the summary list.
  const failuresByHost = (checks.data ?? [])
    .filter((c) => c.Status?.toUpperCase() === "FAIL")
    .reduce<Record<string, number>>((acc, c) => {
      acc[c.Hostname] = (acc[c.Hostname] ?? 0) + 1;
      return acc;
    }, {});

  return (
    <>
      <Header title="Overview" subtitle="Fleet-wide security posture" />
      <main className="flex-1 px-4 md:px-8 py-6 space-y-6 overflow-auto">
        {anyError && <ErrorView message={String(anyError)} />}
        {anyLoading && !hosts.data ? (
          <LoadingView />
        ) : (
          <>
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              <StatCard label="Hosts" value={hosts.data?.length ?? 0} icon={Server} />
              <StatCard label="Packages" value={packages.data?.length ?? 0} icon={PackageIcon} />
              <StatCard label="CIS Checks" value={totalChecks} icon={ShieldCheck} hint={`${passRate}% passing`} />
              <StatCard label="Failures" value={failCount} icon={CircleX} tone="destructive" />
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold">Check results</h2>
                  <div className="text-xs text-muted-foreground">{totalChecks} total</div>
                </div>
                {/* Simple horizontal pass/fail bar */}
                <div className="h-3 w-full rounded-full bg-muted overflow-hidden flex">
                  <div className="bg-success h-full" style={{ width: `${passRate}%` }} />
                  <div className="bg-destructive h-full" style={{ width: `${100 - passRate}%` }} />
                </div>
                <div className="mt-3 flex items-center gap-4 text-xs">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <CircleCheck className="h-3.5 w-3.5 text-success" /> Pass {passCount}
                  </span>
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <CircleX className="h-3.5 w-3.5 text-destructive" /> Fail {failCount}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-sm font-semibold mb-4">Top failing hosts</h2>
                <ul className="space-y-2">
                  {Object.entries(failuresByHost)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(([host, count]) => (
                      <li key={host} className="flex items-center justify-between text-sm">
                        <span className="truncate text-foreground">{host}</span>
                        <StatusBadge status={`${count} FAIL`} />
                      </li>
                    ))}
                  {Object.keys(failuresByHost).length === 0 && (
                    <li className="text-xs text-muted-foreground">No failing checks 🎉</li>
                  )}
                </ul>
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
}
