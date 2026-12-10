import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Facebook, Instagram, Mail, MapPin, Phone, Send, Youtube } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { SiteSettings } from "@/lib/settings";
import { getCategoryTree } from "@/lib/queries/catalog";
import { db } from "@/lib/db";

async function getFooterPages(locale: Locale) {
  try {
    return await db.pageTranslation.findMany({
      where: { locale, page: { isActive: true } },
      orderBy: { page: { sortOrder: "asc" } },
      select: { title: true, slug: true },
    });
  } catch {
    return [];
  }
}

export async function SiteFooter({
  locale,
  settings,
}: {
  locale: Locale;
  settings: SiteSettings;
}) {
  const [t, categories, pages] = await Promise.all([
    getTranslations(),
    getCategoryTree(locale),
    getFooterPages(locale),
  ]);

  const socials = [
    { href: settings.telegram, Icon: Send, label: "Telegram" },
    { href: settings.instagram, Icon: Instagram, label: "Instagram" },
    { href: settings.facebook, Icon: Facebook, label: "Facebook" },
    { href: settings.youtube, Icon: Youtube, label: "YouTube" },
  ].filter((s): s is { href: string; Icon: typeof Send; label: string } => Boolean(s.href));

  const heading = "font-display text-[15px] font-bold uppercase tracking-[0.04em] text-ink-900";
  const link =
    "text-[13px] font-light uppercase tracking-[0.08em] text-ink-700 transition hover:text-brand-600";

  // Core's footer: white, logo on the left, upper-case column titles and
  // links, black round social icons under "join our community".
  return (
    <footer className="mt-16 border-t border-ink-100 bg-white">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr_1.3fr] lg:gap-8 lg:py-16">
        <div>
          <Image
            src="/media/site/logo.png"
            alt="United Sport"
            width={299}
            height={63}
            className="h-11 w-auto"
          />
          <p className="mt-5 max-w-xs text-sm font-light leading-relaxed text-ink-600">
            {t("common.tagline")}
          </p>
        </div>

        <nav aria-label={t("footer.catalogue")}>
          <h2 className={heading}>{t("footer.catalogue")}</h2>
          <ul className="mt-5 space-y-3">
            {categories.map((category) => (
              <li key={category.id}>
                <Link href={`/catalog/${category.slug}`} className={link}>
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/brands" className={link}>
                {t("nav.brands")}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={t("footer.info")}>
          <h2 className={heading}>{t("footer.info")}</h2>
          <ul className="mt-5 space-y-3">
            {pages.map((page) => (
              <li key={page.slug}>
                <Link href={`/info/${page.slug}`} className={link}>
                  {page.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/blog" className={link}>
                {t("nav.blog")}
              </Link>
            </li>
            <li>
              <Link href="/contacts" className={link}>
                {t("nav.contacts")}
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className={heading}>{t("footer.contacts")}</h2>
          <ul className="mt-5 space-y-3 text-sm font-light text-ink-700">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
              <span>{settings.address}</span>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
              <a
                href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
                className="transition hover:text-brand-600"
              >
                {settings.phone}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
              <a href={`mailto:${settings.email}`} className="transition hover:text-brand-600">
                {settings.email}
              </a>
            </li>
          </ul>
          <p className="mt-3 pl-[1.625rem] text-xs font-light text-ink-500">{settings.workingHours}</p>

          {socials.length ? (
            <>
              <h2 className={`${heading} mt-8`}>{t("footer.followUs")}</h2>
              <div className="mt-4 flex gap-3">
                {socials.map(({ href, Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid size-9 place-items-center rounded-full bg-ink-900 text-white transition hover:bg-brand-600"
                  >
                    <Icon className="size-4" aria-hidden />
                  </a>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>

      <div className="border-t border-ink-100">
        <div className="container-page flex flex-col items-center justify-center gap-2 py-5 text-center text-xs tracking-wide text-ink-600 sm:flex-row sm:gap-4">
          <p>
            ©{new Date().getFullYear()} United Sport. {t("footer.rights")}.
          </p>
          <span aria-hidden className="hidden text-ink-300 sm:inline">|</span>
          <Link href="/contacts" className="transition hover:text-brand-600">
            {t("nav.contacts")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
