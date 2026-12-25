import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  compact?: boolean;
  inverted?: boolean;
}

export function Logo({ className, compact = false, inverted = false }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 font-display font-extrabold tracking-tight transition-opacity hover:opacity-90",
        inverted ? "text-white" : "text-foreground",
        className
      )}
    >
      {/* Rising Sun + Sprout Emblem inside Deep Slate Navy badge with Sky/Tangerine accents */}
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm",
          inverted ? "bg-sky-500/20" : "bg-[#0f172a] dark:bg-sky-500/20"
        )}
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M7 15.5a5 5 0 0 1 10 0" fill="#F97316" />
          <path
            d="M4.5 16h15"
            stroke="#38BDF8"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M12 16V8.5"
            stroke="#38BDF8"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M12 10.5c0-2.6 2.1-4.5 4.8-4.5 0 2.7-2 4.5-4.8 4.5Z"
            fill="#38BDF8"
          />
          <path
            d="M12 12c0-2.1-1.7-3.6-3.9-3.6 0 2.2 1.6 3.6 3.9 3.6Z"
            fill="#38BDF8"
            fillOpacity="0.65"
          />
        </svg>
      </span>
      {!compact && (
        <span className="text-xl leading-none">
          Sobuj<span className={inverted ? "text-sky-400" : "text-orange-500"}>Box</span>
        </span>
      )}
    </Link>
  );
}
