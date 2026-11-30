"use client";

import { Bell } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function NotificationMenu() {
  const t = useTranslations("navigation");
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button type="button" variant="ghost" size="icon" aria-label={t("notifications")} />
        }
      >
        <Bell />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56">
        <p>{t("noNotifications")}</p>
      </PopoverContent>
    </Popover>
  );
}
