import { Loader2, AlertTriangle } from "lucide-react";

export function LoadingView({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin" />
      {label}
    </div>
  );
}

export function ErrorView({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive flex items-start gap-2">
      <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
      <div>
        <div className="font-medium">Failed to load data</div>
        <div className="text-xs opacity-80 mt-1">{message}</div>
      </div>
    </div>
  );
}

export function EmptyView({ label = "No data available" }: { label?: string }) {
  return (
    <div className="py-12 text-center text-sm text-muted-foreground">{label}</div>
  );
}