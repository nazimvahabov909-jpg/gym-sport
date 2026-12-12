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
  /** Logo in the header (and the footer, unless logoFooter is set). */
  logo: string | null;
  /** Optional footer variant, e.g. a different colour. */
  logoFooter: string | null;
  /** Browser-tab icon and home-screen icon; a square PNG works best. */
  favicon: string | null;
};

export const DEFAULT_LOGO = "/media/site/united-sport.png";
export const DEFAULT_FAVICON = "/media/site/icon.png";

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
  logo: DEFAULT_LOGO,
  logoFooter: null,
  favicon: DEFAULT_FAVICON,
};

/**
 * Cached per request: the header, the footer and the product page all need
 * settings, and none of them should trigger its own query.
 */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const row = await db.setting.findUnique({ where: { key: "site" } });
    if (!row) return DEFAULT_SETTINGS;
    const merged = { ...DEFAULT_SETTINGS, ...(row.value as Partial<SiteSettings>) };
    // An emptied field in the admin means "use the default", never "no logo".
    return {
      ...merged,
      logo: merged.logo || DEFAULT_LOGO,
      favicon: merged.favicon || DEFAULT_FAVICON,
    };
  } catch {
    // The storefront must still render if the DB is briefly unreachable.
    return DEFAULT_SETTINGS;
  }
});
