import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: string }) {
  const isPass = status?.toUpperCase() === "PASS";
  const isFail = status?.toUpperCase() === "FAIL";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        isPass && "bg-success/15 text-success",
        isFail && "bg-destructive/15 text-destructive",
        !isPass && !isFail && "bg-muted text-muted-foreground",
      )}
    >
      {status}
    </span>
  );
}