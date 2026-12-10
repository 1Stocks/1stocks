import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Stacked cards. Settings → Advanced and both stock-detail columns share this rhythm. */
export function CardStack({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("grid gap-4 lg:gap-6", className)} {...props} />;
}
