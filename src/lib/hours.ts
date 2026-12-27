import type { Locale } from "@/i18n/routing";

/** Monday first: Russian, Uzbek and English short names of each weekday. */
const DAYS = [
  { ru: "Пн", uz: "Du", en: "Mon", schema: "Monday" },
  { ru: "Вт", uz: "Se", en: "Tue", schema: "Tuesday" },
  { ru: "Ср", uz: "Ch", en: "Wed", schema: "Wednesday" },
  { ru: "Чт", uz: "Pa", en: "Thu", schema: "Thursday" },
  { ru: "Пт", uz: "Ju", en: "Fri", schema: "Friday" },
  { ru: "Сб", uz: "Sh", en: "Sat", schema: "Saturday" },
  { ru: "Вс", uz: "Ya", en: "Sun", schema: "Sunday" },
];

/** "Пн–Сб 09:00 – 18:00" → "Mon–Sat 09:00 – 18:00"; other text is left alone. */
export function translateHours(text: string, locale: Locale) {
  if (locale === "ru") return text;
  return text.replace(/(?<!\p{L})(Пн|Вт|Ср|Чт|Пт|Сб|Вс)(?!\p{L})/gu, (day) =>
    DAYS.find((d) => d.ru === day)![locale],
  );
}

/**
 * Opening hours as schema.org data, read from the text typed in admin. Only
 * the plain "Пн–Сб 09:00 – 18:00" form is understood; anything else (breaks,
 * several ranges) returns null rather than publishing wrong hours.
 */
export function openingHoursSpec(text: string) {
  const match = /^\s*(\p{L}{2})\s*[-–—]\s*(\p{L}{2})[\s,:]+(\d{1,2}:\d{2})\s*[-–—]\s*(\d{1,2}:\d{2})\s*$/u.exec(text);
  if (!match) return null;
  const from = DAYS.findIndex((d) => d.ru.toLowerCase() === match[1].toLowerCase());
  const to = DAYS.findIndex((d) => d.ru.toLowerCase() === match[2].toLowerCase());
  if (from < 0 || to < from) return null;
  return {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: DAYS.slice(from, to + 1).map((d) => d.schema),
    opens: match[3].padStart(5, "0"),
    closes: match[4].padStart(5, "0"),
  };
}
