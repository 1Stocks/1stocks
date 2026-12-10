const sellPaint = ["bg-destructive", "font-semibold", "text-sidebar"] as const;

/** Always-on Sell action. The holding-detail button uses this directly. */
export const sellActionClass = [
  ...sellPaint,
  "hover:bg-destructive",
  "hover:text-sidebar",
  "active:bg-destructive",
  "active:text-sidebar",
  "data-[pressed]:border-transparent",
  "data-[pressed]:bg-destructive",
  "data-[pressed]:text-sidebar",
].join(" ");

/** Buy/sell toggle item. The pressed state is the same paint as `sellActionClass`. */
export const sellToggleItemClass = [
  "h-9 w-full rounded-lg text-[13.5px] leading-5 font-medium text-muted-foreground",
  ...sellPaint.flatMap((token) => [
    `aria-pressed:${token}`,
    `aria-pressed:hover:${token}`,
    `aria-pressed:active:${token}`,
  ]),
].join(" ");
