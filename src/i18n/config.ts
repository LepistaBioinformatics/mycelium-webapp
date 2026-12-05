import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import enTranslation from "./en/translations.json";
import ptBrTranslation from "./pt-br/translations.json";
import esTranslation from "./es/translations.json";

export enum Language {
    EN = "en",
    PT_BR = "ptBr",
    ES = "es",
}

const LANGUAGE_KEY = "myc-language";
const ACCOUNT_LOCALE_KEY = "myc-account-locale";

function toLanguage(value: string | null | undefined): Language | null {
    if (value === "pt-BR") return Language.PT_BR;

    return Object.values(Language).find((language) => language === value) ?? null;
}

/**
 * Switch to the language the account prefers (`meta.locale`).
 *
 * Each preference is applied once per browser: a language picked afterwards
 * in the language selector is kept until the preference itself changes.
 * `force` applies it regardless (the user has just saved it).
 */
export function applyAccountLocale(
    locale: string | null | undefined,
    force = false
) {
    const language = toLanguage(locale);

    if (!language || !locale) return;
    if (!force && localStorage.getItem(ACCOUNT_LOCALE_KEY) === locale) return;

    localStorage.setItem(ACCOUNT_LOCALE_KEY, locale);
    void i18next.changeLanguage(language);
}

i18next.on("languageChanged", (language) => {
    localStorage.setItem(LANGUAGE_KEY, language);
});

i18next.use(initReactI18next).init({
    debug: import.meta.env.PROD ? false : true,
    resources: {
        [Language.EN]: {
            translation: enTranslation,
        },
        [Language.PT_BR]: {
            translation: ptBrTranslation,
        },
        [Language.ES]: {
            translation: esTranslation,
        },
    },
    // The language used last in this browser, English on a first visit
    lng: toLanguage(localStorage.getItem(LANGUAGE_KEY)) ?? Language.EN,
    fallbackLng: Language.EN,
    interpolation: {
        escapeValue: false,
    },
});
