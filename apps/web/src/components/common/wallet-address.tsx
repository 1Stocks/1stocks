"use client";

import { Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function shortenWalletAddress(address: string) {
  if (address.length <= 11) return address;
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export function WalletAddress({ address }: { address: string }) {
  const t = useTranslations("account");

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      toast.success(t("addressCopied"));
    } catch {
      return;
    }
  }

  return (
    <span className="inline-flex max-w-full items-center gap-1">
      <code className="font-mono text-xs">{shortenWalletAddress(address)}</code>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                aria-label={t("copyAddress")}
                onClick={() => void copyAddress()}
              />
            }
          >
            <Copy />
          </TooltipTrigger>
          <TooltipContent>{t("copyAddress")}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </span>
  );
}
