import { components } from "@/services/openapi/mycelium-schema";
import { Language } from "@/i18n/config";

type BrowserFamily = components["schemas"]["BrowserFamily"];
type OsFamily = components["schemas"]["OsFamily"];
type LoginChannel = components["schemas"]["LoginChannel"];
type LoginLocation = components["schemas"]["LoginLocation"];

type Translate = (key: string) => string;

const PREFIX = "screens.Dashboard.Profile.RecentActivitySection";

// Brand names are not translated; `null` falls back to the translated
// "Other" / "Unknown" labels.
const BROWSER_NAMES: Record<BrowserFamily, string | null> = {
  edge: "Microsoft Edge",
  opera: "Opera",
  "samsung-internet": "Samsung Internet",
  firefox: "Firefox",
  chrome: "Chrome",
  safari: "Safari",
  other: null,
  unknown: null,
};

const OS_NAMES: Record<OsFamily, string | null> = {
  windows: "Windows",
  macos: "macOS",
  ios: "iOS",
  android: "Android",
  linux: "Linux",
  chromeos: "ChromeOS",
  other: null,
  unknown: null,
};

const CHANNEL_KEYS: Record<LoginChannel, string> = {
  hostedLogin: `${PREFIX}.channel.hostedLogin`,
  telegram: `${PREFIX}.channel.telegram`,
  federationLink: `${PREFIX}.channel.federationLink`,
};

function familyFallback(family: string, t: Translate): string {
  return family === "other" ? t(`${PREFIX}.other`) : t(`${PREFIX}.unknown`);
}

export function browserLabel(browser: BrowserFamily, t: Translate): string {
  return BROWSER_NAMES[browser] ?? familyFallback(browser, t);
}

export function osLabel(os: OsFamily, t: Translate): string {
  return OS_NAMES[os] ?? familyFallback(os, t);
}

export function channelLabel(channel: LoginChannel, t: Translate): string {
  const key = CHANNEL_KEYS[channel];
  return key ? t(key) : channel;
}

/** BCP 47 tag of an app language (`ptBr` is not a valid tag) */
export function toLocaleTag(language: string | undefined): string | undefined {
  if (!language) return undefined;
  if (language === Language.PT_BR) return "pt-BR";
  return language;
}

/** Country name in `locale`, or the code itself when Intl cannot name it */
export function countryName(code: string, locale?: string): string {
  try {
    if (typeof Intl.DisplayNames !== "function") return code;
    const names = new Intl.DisplayNames(locale ? [locale] : undefined, {
      type: "region",
    });
    return names.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

export function locationLabel(
  location: LoginLocation | null | undefined,
  locale?: string
): string | null {
  if (!location) return null;
  const country = countryName(location.countryCode, locale);
  return location.city ? `${location.city}, ${country}` : country;
}

export function formatLoginDate(iso: string, locale?: string): string {
  return new Date(iso).toLocaleString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
