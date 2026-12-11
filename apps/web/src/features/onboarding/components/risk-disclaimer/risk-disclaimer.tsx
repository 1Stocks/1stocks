"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DisclaimerContent } from "@/features/disclaimer/components/disclaimer-content";

export function RiskDisclaimer() {
  const t = useTranslations("product");
  const legal = useTranslations("disclaimer");

  return (
    <Dialog>
      <DialogTrigger
        render={<Button type="button" variant="link" className="justify-self-center" />}
      >
        {t("readFullDisclaimer")}
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-h-[85svh] grid-rows-[auto_minmax(0,1fr)_auto] gap-4 overflow-hidden border border-border motion-reduce:animate-none! sm:max-w-lg"
      >
        <DialogTitle className="font-display text-2xl font-semibold">{legal("title")}</DialogTitle>
        <div tabIndex={0} className="min-h-0 overflow-auto overscroll-contain pr-1">
          <DisclaimerContent />
        </div>
        <DialogClose
          render={<Button type="button" variant="outline" className="justify-self-end" />}
        >
          {t("backToRisks")}
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
