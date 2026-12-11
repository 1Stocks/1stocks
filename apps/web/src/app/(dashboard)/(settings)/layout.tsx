import type { ReactNode } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { SettingsFrame } from "@/features/settings";

export default function SettingsSectionLayout({ children }: { children: ReactNode }) {
  return (
    <PageContainer>
      <SettingsFrame>{children}</SettingsFrame>
    </PageContainer>
  );
}
