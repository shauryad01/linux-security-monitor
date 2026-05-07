import { Activity } from "lucide-react";

export function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="border-b border-border bg-card/40 px-4 md:px-8 py-4 flex items-center justify-between gap-4">
      <div>
        <h1 className="text-lg md:text-xl font-semibold text-foreground">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-60 animate-ping" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
        </span>
        <Activity className="h-3.5 w-3.5" />
        Live · auto-refresh 30s
      </div>
    </header>
  );
}