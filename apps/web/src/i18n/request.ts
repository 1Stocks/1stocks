import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { defaultLocale, isLocale, localeCookieName, type Locale } from "./config";

function fromAcceptLanguage(header: string | null): Locale | undefined {
  const first = header?.split(",")[0]?.trim().slice(0, 2).toLowerCase();
  return isLocale(first) ? first : undefined;
}

export default getRequestConfig(async () => {
  const cookie = (await cookies()).get(localeCookieName)?.value;
  const locale = isLocale(cookie)
    ? cookie
    : (fromAcceptLanguage((await headers()).get("accept-language")) ?? defaultLocale);
  return { locale, messages: (await import(`../../messages/${locale}.json`)).default };
});
