import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Server, Package, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/hosts", label: "Hosts", icon: Server },
  { to: "/packages", label: "Packages", icon: Package },
  { to: "/checks", label: "Checks", icon: ShieldCheck },
] as const;

export function MobileNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="md:hidden flex items-center gap-1 overflow-x-auto border-b border-border bg-card px-2 py-2">
      {items.map(({ to, label, icon: Icon }) => {
        const active = pathname === to;
        return (
          <Link
            key={to}
            to={to}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs whitespace-nowrap transition-colors",
              active ? "bg-accent text-primary" : "text-muted-foreground hover:bg-accent/60",
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}