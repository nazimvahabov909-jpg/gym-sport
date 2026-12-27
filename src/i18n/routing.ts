import { defineRouting } from "next-intl/routing";

export const locales = ["ru", "uz", "en"] as const;
export type Locale = (typeof locales)[number];

export const localeLabels: Record<Locale, string> = {
  ru: "Русский",
  uz: "O‘zbekcha",
  en: "English",
};

/** Used for <html lang> and hreflang — the region makes the signal specific. */
export const htmlLang: Record<Locale, string> = {
  ru: "ru-UZ",
  uz: "uz-UZ",
  en: "en",
};

export const routing = defineRouting({
  locales,
  defaultLocale: "ru",
  // Every locale carries its own prefix so each one is a distinct, indexable
  // URL — no duplicate content between "/" and "/ru".
  localePrefix: "always",
  // next-intl's automatic Link header assumes one slug for every language and
  // so advertised translations that 404. Pages emit their own hreflang tags.
  alternateLinks: false,
});
