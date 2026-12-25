import { cn } from "@/lib/utils";
import { STATUS_BADGE_STYLES } from "@/lib/constants";
import { formatStatusLabel } from "@/lib/format";

interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const style =
    STATUS_BADGE_STYLES[status] ||
    "bg-stone-500/12 text-stone-700 dark:text-stone-300 border-stone-500/25";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        style,
        className
      )}
    >
      {label ?? formatStatusLabel(status)}
    </span>
  );
}
