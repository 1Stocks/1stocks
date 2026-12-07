export const settingsNavItems = [
  { id: "profile", href: "/settings" },
  { id: "security", href: "/settings/security" },
  { id: "accounts", href: "/settings/accounts" },
  { id: "notifications", href: "/settings/notifications" },
  { id: "appearance", href: "/settings/appearance" },
  { id: "advanced", href: "/settings/advanced" },
] as const;

export const settingsLinkItems = [
  { id: "help", href: "/help" },
  { id: "disclaimer", href: "/disclaimer" },
] as const;

export type SettingsNavId =
  (typeof settingsNavItems)[number]["id"] | (typeof settingsLinkItems)[number]["id"];

export function isSettingsNavActive(pathname: string, href: string) {
  if (href === "/settings") return pathname === "/settings";
  return pathname === href;
}
