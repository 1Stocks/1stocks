"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { NavMain, NavSettings } from "@/components/layout/nav-main";
import { NavUser } from "@/components/layout/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

function BrandLink() {
  const t = useTranslations("navigation");
  const { setOpenMobile } = useSidebar();
  return (
    <SidebarMenuButton
      size="lg"
      tooltip={t("homeLink")}
      render={<Link href="/home" aria-label={t("homeLink")} onClick={() => setOpenMobile(false)} />}
    >
      <Image src="/brand/icon.svg" alt="" width={16} height={16} unoptimized className="size-4" />
      <span className="truncate font-semibold">
        One<span className="text-primary">Stocks</span>
      </span>
    </SidebarMenuButton>
  );
}

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <BrandLink />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain />
      </SidebarContent>
      <SidebarFooter>
        <NavSettings />
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
