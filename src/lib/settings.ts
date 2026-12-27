import { cache } from "react";
import { db } from "@/lib/db";
import type { Locale } from "@/i18n/routing";
import { translateHours } from "@/lib/hours";

export type SiteSettings = {
  phone: string;
  phoneSecondary: string | null;
  email: string;
  /** Russian; the other languages fall back to it when left empty. */
  address: string;
  addressUz: string | null;
  addressEn: string | null;
  workingHours: string;
  workingHoursUz: string | null;
  workingHoursEn: string | null;
  city: string;
  /** Showroom position and map link, for the contacts page and structured data. */
  latitude: number | null;
  longitude: number | null;
  mapUrl: string | null;
  /** Search-console ownership codes (the `content` of the meta tag). */
  googleVerification: string | null;
  yandexVerification: string | null;
  bingVerification: string | null;
  currency: string;
  telegram: string | null;
  instagram: string | null;
  facebook: string | null;
  youtube: string | null;
  tiktok: string | null;
  /** A wa.me link or just the phone number. */
  whatsapp: string | null;
  /** Hero background video (desktop) — a path under /public or a full URL. */
  heroVideo: string | null;
  /** Portrait cut for phones; falls back to heroVideo when empty. */
  heroVideoMobile: string | null;
  /** First frame shown while the video loads; empty = bundled still or a slide. */
  heroPoster: string | null;
  heroPosterMobile: string | null;
  /** Stats band. Empty models/brands = counted from the catalogue. */
  statsModels: string | null;
  statsBrands: string | null;
  statsYears: string | null;
  /** Background of the stats band; empty = the second slide. */
  statsImage: string | null;
  /** Photo of the "turnkey" block; empty = the first category image. */
  turnkeyImage: string | null;
  /** Picture shown when the home page is shared in Telegram, Facebook… */
  ogImage: string | null;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  phone: "+998 98 128 01 28",
  phoneSecondary: null,
  email: "info@unitedsport.az",
  address: "Toshkent, O‘zbekiston",
  addressUz: null,
  addressEn: null,
  workingHours: "09:00 – 18:00",
  workingHoursUz: null,
  workingHoursEn: null,
  city: "Tashkent",
  latitude: null,
  longitude: null,
  mapUrl: null,
  googleVerification: null,
  yandexVerification: null,
  bingVerification: null,
  currency: "UZS",
  telegram: null,
  instagram: null,
  facebook: null,
  youtube: null,
  tiktok: null,
  whatsapp: null,
  heroVideo: "/media/hero/hero.mp4",
  heroVideoMobile: "/media/hero/hero-mobile.mp4",
  heroPoster: null,
  heroPosterMobile: null,
  statsModels: null,
  statsBrands: null,
  statsYears: "10+",
  statsImage: null,
  turnkeyImage: null,
  ogImage: null,
};

/**
 * Cached per request: the header, the footer and the product page all need
 * settings, and none of them should trigger its own query.
 */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const row = await db.setting.findUnique({ where: { key: "site" } });
    if (!row) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(row.value as Partial<SiteSettings>) };
  } catch {
    // The storefront must still render if the DB is briefly unreachable.
    return DEFAULT_SETTINGS;
  }
});

/** Settings with the address and opening hours in the visitor's language. */
export async function getLocalSettings(locale: Locale): Promise<SiteSettings> {
  const s = await getSettings();
  const address = { ru: null, uz: s.addressUz, en: s.addressEn }[locale];
  const hours = { ru: null, uz: s.workingHoursUz, en: s.workingHoursEn }[locale];
  return {
    ...s,
    address: address || s.address,
    workingHours: hours || translateHours(s.workingHours, locale),
  };
}
