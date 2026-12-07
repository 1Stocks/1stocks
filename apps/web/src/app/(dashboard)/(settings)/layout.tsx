import type { ReactNode } from "react";
import { SettingsFrame } from "@/features/settings";

export default function SettingsSectionLayout({ children }: { children: ReactNode }) {
  return <SettingsFrame>{children}</SettingsFrame>;
}
