import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { htmlLang, routing, type Locale } from "@/i18n/routing";
import { getLocalSettings, getSettings } from "@/lib/settings";
import { getBrands } from "@/lib/queries/catalog";
import { INDEXABLE, jsonLdScript, organizationJsonLd, SITE_NAME, siteUrl } from "@/lib/seo";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { BottomNav } from "@/components/layout/BottomNav";
import { FloatingSocials } from "@/components/layout/FloatingSocials";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import "@/app/globals.css";


export const viewport: Viewport = {
  themeColor: "#0aadf0",
  colorScheme: "light",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safe = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const [t, settings] = await Promise.all([getTranslations({ locale: safe }), getSettings()]);
  const bing = settings.bingVerification;
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: `${t("seo.homeTitle")} | ${SITE_NAME}`,
      template: `%s | ${SITE_NAME}`,
    },
    applicationName: SITE_NAME,
    icons: { icon: "/favicon.ico", apple: "/media/site/apple-touch-icon.png" },
    robots: INDEXABLE,
    openGraph: { siteName: SITE_NAME, locale: htmlLang[safe].replace("-", "_") },
    verification: {
      google: settings.googleVerification ?? undefined,
      yandex: settings.yandexVerification ?? undefined,
      other: bing ? { "msvalidate.01": bing } : undefined,
    },
    formatDetection: { telephone: true },
  };
}

export default async function StorefrontLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  // The two Montserrat subsets almost every page needs (Latin for EN/UZ,
  // Cyrillic for RU); the rest load on demand through unicode-range.
  for (const subset of ["latin", "cyrillic"]) {
    preload(`/fonts/montserrat/montserrat-${subset}.woff2`, {
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous",
    });
  }

  const [settings, t, brands, messages] = await Promise.all([
    getLocalSettings(locale),
    getTranslations(),
    getBrands(),
    getMessages(),
  ]);

  return (
    <html lang={htmlLang[locale as Locale]}>
      {/* Extensions such as Grammarly add their own attributes to <body> before
          React hydrates, which React would otherwise report as a mismatch. The
          suppression is one level deep, so real mismatches inside the page are
          still reported. */}
      <body
        suppressHydrationWarning
        className="flex min-h-dvh flex-col bg-white pb-[calc(var(--bottom-nav)+env(safe-area-inset-bottom))] text-ink-900 antialiased lg:pb-0"
      >
        {/* Client components get their labels as props; only error.tsx reads
            messages itself, so the rest stays out of every page's HTML. */}
        <NextIntlClientProvider messages={{ errors: messages.errors }}>
          <SessionProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white"
          >
            {t("common.skipToContent")}
          </a>
          <SiteHeader locale={locale as Locale} settings={settings} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter locale={locale as Locale} settings={settings} />
          <FloatingSocials settings={settings} />
          <BottomNav
            labels={{
              nav: t("common.menu"),
              home: t("nav.home"),
              catalog: t("nav.catalog"),
              brands: t("nav.brands"),
              account: t("nav.account"),
              contacts: t("nav.contacts"),
            }}
          />
          </SessionProvider>
        </NextIntlClientProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(
              organizationJsonLd(settings, brands.map((b) => b.name), t("seo.homeDescription")),
            ) }}
        />
      </body>
    </html>
  );
}
