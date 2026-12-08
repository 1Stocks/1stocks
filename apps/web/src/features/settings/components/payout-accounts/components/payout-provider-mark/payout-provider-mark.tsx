import Image from "next/image";
import type { PayoutProvider } from "@/features/settings/model/payout-accounts.mock";
import { cn } from "@/lib/utils";

export function PayoutProviderMark({
  provider,
  className,
}: {
  provider: Pick<PayoutProvider, "logo" | "light">;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid h-8 w-14 shrink-0 place-items-center overflow-hidden rounded-md px-1.5",
        provider.light ? "bg-white" : "bg-secondary",
        className,
      )}
    >
      <Image
        src={provider.logo}
        alt=""
        width={56}
        height={24}
        unoptimized
        className="h-5 w-auto max-w-full object-contain"
      />
    </span>
  );
}
