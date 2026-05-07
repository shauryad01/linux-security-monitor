import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Server, Package, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/hosts", label: "Hosts", icon: Server },
  { to: "/packages", label: "Packages", icon: Package },
  { to: "/checks", label: "CIS Checks", icon: ShieldCheck },
] as const;

export function Sidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <aside className="hidden md:flex md:w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="px-5 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-primary/15 grid place-items-center">
            <ShieldCheck className="h-4 w-4 text-primary" />
          </div>
          <div>
            <div className="text-sm font-semibold text-sidebar-foreground">Visiblaze</div>
            <div className="text-[11px] text-muted-foreground">Security Monitoring</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-primary"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/60",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}