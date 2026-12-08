export const deviceBrowsers = ["chrome", "safari", "firefox", "edge", "browser"] as const;
export const devicePlatforms = ["mac", "windows", "ios", "android", "linux", "device"] as const;

export type DeviceBrowser = (typeof deviceBrowsers)[number];
export type DevicePlatform = (typeof devicePlatforms)[number];

export function deviceBrowser(userAgent: string): DeviceBrowser {
  if (userAgent.includes("Edg/")) return "edge";
  if (userAgent.includes("Chrome/") || userAgent.includes("CriOS/")) return "chrome";
  if (userAgent.includes("Firefox/") || userAgent.includes("FxiOS/")) return "firefox";
  if (userAgent.includes("Safari/")) return "safari";
  return "browser";
}

export function devicePlatform(userAgent: string): DevicePlatform {
  if (/iPhone|iPad/.test(userAgent)) return "ios";
  if (userAgent.includes("Android")) return "android";
  if (userAgent.includes("Mac OS")) return "mac";
  if (userAgent.includes("Windows")) return "windows";
  if (userAgent.includes("Linux")) return "linux";
  return "device";
}
