import Link from "next/link";
import { ChevronRight, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NotificationItem as Notification } from "@/types/notifications.types";

export function NotificationItem({
  item,
  selected,
  label,
  onSelect,
  onOpen,
}: {
  item: Notification;
  selected: boolean;
  label: string;
  onSelect: (checked: boolean) => void;
  onOpen: () => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg px-1.5 py-1.5 hover:bg-secondary">
      <input
        type="checkbox"
        className="size-3.5 shrink-0 accent-primary"
        checked={selected && !item.read}
        disabled={item.read}
        aria-label={`${label}: ${item.title}`}
        onChange={(event) => onSelect(event.target.checked)}
      />
      <Link
        href="/history"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10">
          <TrendingUp aria-hidden className="size-4 text-primary" />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn("block text-[13px] font-semibold", !item.read && "text-primary")}>
            {item.title} · {item.body}
          </span>
          <span className="block text-xs text-muted-foreground">{item.timestamp}</span>
        </span>
        {!item.read && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />}
        <ChevronRight aria-hidden className="size-3.5 text-muted-foreground" />
      </Link>
    </div>
  );
}
