import { cache } from "react";
import { db } from "@/lib/db";

export type SiteSettings = {
  phone: string;
  phoneSecondary: string | null;
  email: string;
  address: string;
  workingHours: string;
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
  workingHours: "09:00 – 18:00",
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
