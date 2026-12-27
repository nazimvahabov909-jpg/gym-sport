import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { SiteSettings } from "@/lib/settings";
import { getCategoryTree } from "@/lib/queries/catalog";
import { db } from "@/lib/db";
import { buttonClass } from "@/components/ui/Button";
import { SocialLinks, socialLinks } from "./SocialLinks";

/** Small print: goes in the bottom bar instead of the information column. */
const LEGAL = ["privacy", "terms"];

async function getFooterPages(locale: Locale) {
  try {
    return await db.pageTranslation.findMany({
      where: { locale, page: { isActive: true } },
      orderBy: { page: { sortOrder: "asc" } },
      select: { title: true, slug: true, page: { select: { key: true } } },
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

  const socials = socialLinks(settings);

  const info = pages.filter(({ page }) => !LEGAL.includes(page.key));
  const legal = pages.filter(({ page }) => LEGAL.includes(page.key));

  const heading = "text-base font-bold text-white";
  const link =
    "inline-block py-1.5 text-[15px] leading-snug text-navy-200 transition hover:text-brand-400";

  const contacts = [
    {
      Icon: Phone,
      label: settings.phone,
      href: `tel:${settings.phone.replace(/[^+\d]/g, "")}`,
      strong: true,
    },
    { Icon: Mail, label: settings.email, href: `mailto:${settings.email}` },
    { Icon: MapPin, label: settings.address, href: settings.mapUrl },
    { Icon: Clock, label: settings.workingHours, href: null },
  ].filter((row) => row.label);

  // Dark, sentence-case and readable. Phones: brand, contacts, then the two
  // link lists side by side, so the whole footer stays about one screen tall.
  return (
    <footer className="mt-16 bg-navy-900 text-navy-200">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-10 py-10 md:py-14 lg:grid-cols-[1.3fr_1fr_1fr_1.35fr] lg:gap-x-10">
        <div className="col-span-2 md:col-span-1">
          {/* The logo's navy half needs a light ground. */}
          <span className="inline-block rounded bg-white px-3 py-2">
            <Image
              src="/media/site/logo.png"
              alt="United Sport"
              width={299}
              height={63}
              className="h-9 w-auto"
            />
          </span>
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed">{t("common.tagline")}</p>
          <SocialLinks links={socials} variant="footer" className="mt-5" />
        </div>

        <div className="col-span-2 md:col-span-1 lg:order-last">
          <h2 className={heading}>{t("footer.contacts")}</h2>
          <ul className="mt-4 space-y-1">
            {contacts.map(({ Icon, label, href, strong }) => {
              const text = `min-w-0 [overflow-wrap:anywhere] ${
                strong ? "text-lg font-bold text-white" : "text-[15px]"
              }`;
              return (
                <li key={label} className="flex min-h-10 items-center gap-3">
                  <Icon className="size-5 shrink-0 text-brand-500" strokeWidth={1.75} aria-hidden />
                  {href ? (
                    <a
                      href={href}
                      {...(href.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className={`${text} transition hover:text-brand-400`}
                    >
                      {label}
                    </a>
                  ) : (
                    <span className={text}>{label}</span>
                  )}
                </li>
              );
            })}
          </ul>
          <Link
            href="/contacts"
            className={buttonClass("primary", "md", "mt-5 w-full whitespace-normal! text-center sm:w-auto")}
          >
            {t("lead.callback")}
          </Link>
        </div>

        <nav aria-label={t("footer.catalogue")}>
          <h2 className={heading}>{t("footer.catalogue")}</h2>
          <ul className="mt-3">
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
          <ul className="mt-3">
            {info.map((page) => (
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
          </ul>
        </nav>
      </div>

      {/* Right padding keeps the small print clear of the floating buttons. */}
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-5 text-[13px] text-navy-300 md:flex-row md:items-center md:justify-between">
          <p className="pr-16 md:pr-0">
            © {new Date().getFullYear()} United Sport. {t("footer.rights")}.
          </p>
          <ul className="flex flex-col gap-x-6 gap-y-2 pr-16 sm:flex-row">
            {legal.map((page) => (
              <li key={page.slug}>
                <Link href={`/info/${page.slug}`} className="transition hover:text-brand-400">
                  {page.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
