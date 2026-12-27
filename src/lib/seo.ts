import type { Metadata } from "next";
import { htmlLang, locales, type Locale } from "@/i18n/routing";
import type { SiteSettings } from "@/lib/settings";
import { openingHoursSpec } from "@/lib/hours";

export const SITE_NAME = "United Sport";

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function absolute(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

/** hreflang → URL for every locale that has the page, plus x-default (Russian). */
export function languageUrls(pathFor: (l: Locale) => string | null | undefined) {
  // The home page's path is "", which is falsy — compare against null and
  // undefined so the root does not silently lose its tags.
  const languages: Record<string, string> = {};
  for (const l of locales) {
    const path = pathFor(l);
    if (path != null) languages[htmlLang[l]] = absolute(`/${l}${path}`);
  }
  const ru = pathFor("ru");
  if (ru != null) languages["x-default"] = absolute(`/ru${ru}`);
  return languages;
}

/**
 * Canonical + hreflang block.
 *
 * `pathFor` returns the locale-specific path (slugs differ per language), or
 * null when that translation does not exist — a missing page must not claim an
 * alternate that 404s.
 */
export function alternatesFor(
  locale: Locale,
  pathFor: (l: Locale) => string | null,
): Metadata["alternates"] {
  const self = pathFor(locale);
  return {
    canonical: self !== null ? absolute(`/${locale}${self}`) : undefined,
    languages: languageUrls(pathFor),
  };
}

/** Same path in every locale — used by static pages like /brands or /contacts. */
export const samePath = (path: string) => () => path;

// ─── Titles and descriptions ────────────────────────────────────────────────

/** Plain text of at most `max` characters, cut between words. */
export function clip(text: string | null | undefined, max = 160): string | undefined {
  const plain = (text ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return undefined;
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > max / 2 ? space : cut.length).replace(/[\s,.;:—–-]+$/, "")}…`;
}

/**
 * The SEO title typed in admin, or null when there is none. The catalogue
 * import filled the column with "<name> — United Sport", which says no more
 * than the name does, so that value counts as empty.
 */
export function customTitle(metaTitle: string | null | undefined, name: string): string | null {
  const title = metaTitle?.trim();
  if (!title || title === name || title === `${name} — ${SITE_NAME}`) return null;
  return title;
}

/** An admin title is used exactly as typed; a generated one gets the site suffix. */
export function pageTitle(custom: string | null, fallback: string): Metadata["title"] {
  return custom ? { absolute: custom } : fallback;
}

/** Without the preview limits Google may show only a thumbnail and a short snippet. */
export const INDEXABLE = {
  index: true,
  follow: true,
  "max-image-preview": "large",
  "max-snippet": -1,
} satisfies Metadata["robots"];

type ListingParams = { page?: string; sort?: string; brand?: string | string[]; stock?: string };

/**
 * Which URL a product list should be indexed under. Page 2, 3… are pages of
 * their own (their products are linked from nowhere else), while sorted and
 * filtered views repeat the same products and stay out of the index.
 */
export function listing(params: ListingParams) {
  const n = Math.trunc(Number(params.page));
  const page = Number.isFinite(n) && n > 1 ? n : 1;
  const filtered = Boolean(params.sort || params.brand?.length || params.stock);
  return {
    page,
    query: page > 1 ? `?page=${page}` : "",
    robots: filtered ? { index: false, follow: true } : INDEXABLE,
  };
}

type OgInput = {
  title: string;
  description?: string | null;
  locale: Locale;
  path: string;
  images?: string[];
  type?: "website" | "article";
};

export function openGraph({ title, description, locale, path, images, type = "website" }: OgInput) {
  return {
    title,
    description: description ?? undefined,
    url: absolute(`/${locale}${path}`),
    siteName: SITE_NAME,
    // An unknown segment (e.g. /package.json) reaches here before the layout 404s.
    locale: (htmlLang[locale] ?? htmlLang.ru).replace("-", "_"),
    type,
    images: (images?.length ? images : ["/media/site/og-default.jpg"]).map((url) => ({ url: absolute(url) })),
  } satisfies Metadata["openGraph"];
}

// ─── JSON-LD ────────────────────────────────────────────────────────────────

/** One id for the company on every page, so all mentions join into one entity. */
export const organizationId = () => `${siteUrl()}/#organization`;

/**
 * Who the company is, in the form search engines and AI answer engines build
 * their entity graph from: the brands it carries and the profiles that are it
 * (`sameAs`) are what let them connect "United Sport" to those brands and to
 * Uzbekistan when someone asks where to buy one.
 */
export function organizationJsonLd(settings: SiteSettings, brands: string[] = [], description?: string) {
  const whatsapp = settings.whatsapp?.startsWith("http") ? settings.whatsapp : null;
  const sameAs = [
    settings.telegram,
    settings.instagram,
    settings.facebook,
    settings.youtube,
    settings.tiktok,
    whatsapp,
  ].filter((url): url is string => Boolean(url));
  const hours = openingHoursSpec(settings.workingHours);
  const hasGeo = settings.latitude !== null && settings.longitude !== null;

  return {
    "@context": "https://schema.org",
    // A kind of LocalBusiness: what map and "near me" results are built from.
    "@type": "SportingGoodsStore",
    "@id": organizationId(),
    name: SITE_NAME,
    description,
    url: siteUrl(),
    logo: absolute("/media/site/logo.png"),
    image: absolute(settings.ogImage || "/media/site/og-default.jpg"),
    email: settings.email,
    telephone: settings.phone,
    address: {
      "@type": "PostalAddress",
      addressCountry: "UZ",
      addressLocality: settings.city,
      streetAddress: settings.address,
    },
    ...(hasGeo
      ? { geo: { "@type": "GeoCoordinates", latitude: settings.latitude, longitude: settings.longitude } }
      : {}),
    ...(settings.mapUrl ? { hasMap: settings.mapUrl } : {}),
    ...(hours ? { openingHoursSpecification: hours } : {}),
    areaServed: { "@type": "Country", name: "Uzbekistan" },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: settings.phone,
      email: settings.email,
      areaServed: "UZ",
      availableLanguage: ["ru", "uz", "en"],
    },
    ...(brands.length ? { brand: brands.map((name) => ({ "@type": "Brand", name })) } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** The last crumb is the page itself and may go without a URL. */
export function breadcrumbJsonLd(items: { name: string; url?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

const AVAILABILITY = {
  IN_STOCK: "https://schema.org/InStock",
  OUT_OF_STOCK: "https://schema.org/OutOfStock",
  PRE_ORDER: "https://schema.org/PreOrder",
  ON_ORDER: "https://schema.org/BackOrder",
} as const;

type ProductLd = {
  name: string;
  description?: string | null;
  sku?: string | null;
  brand?: string | null;
  category?: string | null;
  images: string[];
  url: string;
  price: number;
  priceOnRequest: boolean;
  stockStatus: keyof typeof AVAILABILITY;
  currency: string;
  /** The specification table, as name/value pairs. */
  specs?: { name: string; value: string }[];
};

export function productJsonLd(p: ProductLd) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${p.url}#product`,
    url: p.url,
    name: p.name,
    description: p.description ?? undefined,
    sku: p.sku ?? undefined,
    category: p.category ?? undefined,
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    // Dimensions, weights and limits as data, not prose — what lets an answer
    // engine compare this machine with another without guessing.
    additionalProperty: p.specs?.length
      ? p.specs.map((s) => ({ "@type": "PropertyValue", name: s.name, value: s.value }))
      : undefined,
    image: p.images.map(absolute),
    offers: {
      "@type": "Offer",
      url: p.url,
      // Schema.org has no "call for price"; 0 with InStock would be a lie, so a
      // quote-only product advertises availability without a price claim.
      ...(p.priceOnRequest ? {} : { price: p.price, priceCurrency: p.currency }),
      availability: AVAILABILITY[p.stockStatus],
      itemCondition: "https://schema.org/NewCondition",
      areaServed: "UZ",
      seller: { "@id": organizationId() },
    },
  };
}

/** The products a listing page shows, in the order it shows them. */
export function itemListJsonLd(items: { name: string; url: string }[], offset = 0) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: offset + i + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function websiteJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: absolute(`/${locale}`),
    inLanguage: htmlLang[locale],
    publisher: { "@id": organizationId() },
    potentialAction: {
      "@type": "SearchAction",
      target: `${absolute(`/${locale}/search`)}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

/** Renders a <script type="application/ld+json"> without dangerous escapes. */
export function jsonLdScript(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
