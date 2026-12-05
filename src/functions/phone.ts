import {
  AsYouType,
  getCountries,
  getExampleNumber,
  isSupportedCountry,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/min";
import examples from "libphonenumber-js/mobile/examples";
import { Language } from "@/i18n/config";

export type { CountryCode };

// Used only while the account has no country: the likeliest one for the
// interface language.
const LANGUAGE_COUNTRY: Record<Language, CountryCode> = {
  [Language.EN]: "US",
  [Language.PT_BR]: "BR",
  [Language.ES]: "ES",
};

const LANGUAGE_LOCALE: Record<Language, string> = {
  [Language.EN]: "en",
  [Language.PT_BR]: "pt-BR",
  [Language.ES]: "es",
};

/**
 * The country a number typed without a "+" code belongs to: the account's
 * country when it has one, otherwise a guess from the interface language.
 */
export function phoneCountry(
  country: string | null | undefined,
  language: string
): CountryCode {
  if (country && isSupportedCountry(country)) return country;
  return LANGUAGE_COUNTRY[language as Language] ?? "US";
}

/** A sample number in the national format of `country`, for placeholders. */
export function phoneExample(country: CountryCode): string {
  return getExampleNumber(country, examples)?.formatNational() ?? "";
}

/** Every country with a phone format, named and sorted in `language`. */
export function countryOptions(
  language: string
): { code: CountryCode; name: string }[] {
  const locale = LANGUAGE_LOCALE[language as Language] ?? "en";
  const names = new Intl.DisplayNames([locale], { type: "region" });

  return getCountries()
    .map((code) => ({ code, name: names.of(code) ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
}

function format(value: string, country: CountryCode): string {
  return new AsYouType(country).input(value);
}

/**
 * Formats a phone number as it is typed. A number starting with "+" follows
 * its own country; any other follows `country`.
 *
 * `previous` is the value the field showed before this keystroke: when a
 * deletion only removed punctuation the mask would put straight back, the
 * last digit goes instead, so backspace never gets stuck.
 */
export function maskPhone(
  value: string,
  country: CountryCode,
  previous = ""
): string {
  const typed = value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
  const masked = format(typed, country);

  if (value.length < previous.length && masked === previous) {
    return format(typed.slice(0, -1), country);
  }

  return masked;
}

/**
 * The international form of a complete number ("+55 11 91234 5678"), so the
 * stored value stands on its own. Incomplete or unrecognised input is
 * returned unchanged.
 */
export function internationalPhone(
  value: string,
  country: CountryCode
): string {
  const parsed = parsePhoneNumberFromString(value, country);

  return parsed?.isPossible() ? parsed.formatInternational() : value;
}
