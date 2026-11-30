import Link from "next/link";
import { Button } from "@/components/ui/button";

export function NavPills({
  label,
  items,
}: {
  label: string;
  items: readonly { href: string; label: string; active?: boolean }[];
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Button
          key={item.href}
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href={item.href} aria-current={item.active ? "page" : undefined} />}
        >
          {item.label}
        </Button>
      ))}
    </nav>
  );
}
