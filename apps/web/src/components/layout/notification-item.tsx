import { Landmark, ShieldAlert, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NotificationItem as Notification } from "@/types/notifications.types";

function CategoryIcon({ category }: { category: Notification["category"] }) {
  switch (category) {
    case "security":
      return <ShieldAlert className="size-3.5 text-warning" />;
    case "bank":
      return <Landmark className="size-3.5 text-info" />;
    case "transaction":
    default:
      return <TrendingUp className="size-3.5 text-primary" />;
  }
}

export function NotificationItem({ item }: { item: Notification }) {
  return (
    <div className="flex items-center gap-3 rounded-[10px] px-2 py-2.5 hover:bg-secondary">
      <div className="grid size-[30px] shrink-0 place-items-center rounded-lg bg-primary/10">
        <CategoryIcon category={item.category} />
      </div>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "text-[13px] leading-4 font-semibold",
            item.read ? "text-foreground" : "text-success",
          )}
        >
          {item.title}
        </p>
        <p className="mt-0.5 text-[11.5px] text-muted-foreground">{item.timestamp}</p>
      </div>
      {!item.read ? (
        <span className="size-[7px] shrink-0 rounded-full bg-primary" aria-hidden="true" />
      ) : null}
    </div>
  );
}
