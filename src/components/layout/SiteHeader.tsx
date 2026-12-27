import { Suspense } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ChevronDown, Heart, Phone, Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { SiteSettings } from "@/lib/settings";
import { getCategoryTree } from "@/lib/queries/catalog";
import { AccountButton } from "./HeaderActions";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { MobileMenu } from "./MobileMenu";
import { SearchForm } from "./SearchForm";
import { SocialLinks, socialLinks } from "./SocialLinks";

/**
 * Laid out like Core Health & Fitness: the logo holds the left edge across two
 * rows; to its right search and account icons, and below them the upper-case
 * grey navigation. On phones: menu, logo, then call,
 * search and language. The
 * brand logos live in their own carousel under the home hero.
 */
export async function SiteHeader({
  locale,
  settings,
}: {
  locale: Locale;
  settings: SiteSettings;
}) {
  // Nothing here touches cookies: the header must stay cacheable so the pages
  // that embed it can be statically rendered. Visitor state arrives from
  // <SessionProvider> on the client.
  const [t, tree] = await Promise.all([getTranslations(), getCategoryTree(locale)]);
  // "Показывать в меню" in admin.
  const categories = tree
    .filter((c) => c.showInMenu)
    .map((c) => ({ ...c, children: c.children.filter((child) => child.showInMenu) }));

  const socials = socialLinks(settings);

  const secondary = [
    { href: "/brands", label: t("nav.brands") },
    { href: "/blog", label: t("nav.blog") },
    { href: "/contacts", label: t("nav.contacts") },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-ink-100 bg-white">
      {/* Phones: the header row has no room, so socials get a strip of their own. */}
      {socials.length ? (
        <div className="border-b border-ink-100 bg-ink-50 lg:hidden">
          <div className="container-page flex h-9 items-center justify-between gap-3">
            <SocialLinks links={socials} variant="strip" className="-ml-1.5" />
            <a
              href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
              className="hidden shrink-0 text-xs font-semibold tracking-wide text-ink-700 min-[360px]:block"
            >
              {settings.phone}
            </a>
          </div>
        </div>
      ) : null}
      <div className="container-page flex h-[4.25rem] items-center gap-2 min-[360px]:gap-3 lg:h-auto lg:items-stretch lg:gap-10 xl:gap-14">
        <MobileMenu
          categories={categories}
          phone={settings.phone}
          email={settings.email}
          socials={<SocialLinks links={socials} variant="menu" />}
          labels={{
            menu: t("common.menu"),
            close: t("common.close"),
            back: t("common.back"),
            search: t("common.search"),
            searchPlaceholder: t("common.searchPlaceholder"),
            catalog: t("nav.catalog"),
            brands: t("nav.brands"),
            blog: t("nav.blog"),
            about: t("nav.about"),
            contacts: t("nav.contacts"),
            account: t("nav.account"),
            wishlist: t("nav.wishlist"),
            viewAll: t("common.viewAll"),
          }}
        />
        <Link
          href="/"
          className="shrink-0 lg:flex lg:items-center lg:py-4"
          aria-label={t("common.siteName")}
        >
          <Image
            src="/media/site/logo.png"
            alt="United Sport"
            width={299}
            height={63}
            priority
            className="h-8 w-auto sm:h-9 lg:h-12"
          />
        </Link>

        {/* ── Desktop: two stacked rows ───────────────────────────────── */}
        <div className="hidden min-w-0 flex-1 flex-col lg:flex">
          <div className="flex h-[4.25rem] items-center gap-6 border-b border-ink-100">
            <SocialLinks links={socials} variant="header" className="ml-auto shrink-0" />
            <div className={`${socials.length ? "" : "ml-auto "}w-60 shrink-0 xl:w-96`}>
              <SearchForm label={t("common.search")} placeholder={t("common.searchPlaceholder")} />
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              <Suspense fallback={<div className="size-9" />}>
                <LocaleSwitcher current={locale} />
              </Suspense>
              <Link
                href="/account/wishlist"
                aria-label={t("nav.wishlist")}
                className="grid size-10 place-items-center rounded-full text-ink-800 transition hover:text-brand-600"
              >
                <Heart className="size-5" aria-hidden />
              </Link>
              <AccountButton labels={{ account: t("account.title"), signIn: t("account.login") }} />
            </div>
          </div>

          <nav aria-label={t("nav.catalog")} className="flex h-14 items-stretch">
            <ul className="flex flex-1 items-stretch">
              {categories.map((category) => (
                <li key={category.id} className="group relative">
                  <Link
                    href={`/catalog/${category.slug}`}
                    className="flex h-full items-center gap-1 whitespace-nowrap px-2.5 font-display text-sm font-semibold uppercase tracking-[0.02em] text-navy-400 transition group-hover:text-brand-600 2xl:px-3.5 2xl:text-[15px]"
                  >
                    {category.name}
                    {category.children.length ? (
                      <ChevronDown
                        className="size-3.5 transition group-hover:rotate-180"
                        aria-hidden
                      />
                    ) : null}
                  </Link>
                  {category.children.length ? (
                    <div className="invisible absolute left-0 top-full z-40 w-72 translate-y-1 border-t-2 border-brand-600 bg-white py-2 opacity-0 shadow-pop transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                      <ul>
                        {category.children.map((child) => (
                          <li key={child.id}>
                            <Link
                              href={`/catalog/${child.slug}`}
                              className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm font-medium uppercase tracking-wide text-ink-700 transition hover:bg-ink-50 hover:text-brand-600"
                            >
                              {child.name}
                              <span className="text-xs text-ink-400">{child.productCount}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
            <ul className="hidden shrink-0 items-stretch xl:flex">
              {secondary.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex h-full items-center whitespace-nowrap px-2.5 font-display text-sm font-semibold uppercase tracking-[0.02em] text-navy-400 transition hover:text-brand-600 2xl:px-3.5 2xl:text-[15px]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* ── Phone / tablet actions ──────────────────────────────────── */}
        <div className="ml-auto flex items-center gap-0.5 lg:hidden">
          <a
            href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
            aria-label={`${t("common.phone")}: ${settings.phone}`}
            className="hidden size-10 place-items-center text-brand-600 min-[360px]:grid"
          >
            <Phone className="size-[1.375rem]" strokeWidth={2.25} aria-hidden />
          </a>
          <Link
            href="/search"
            aria-label={t("common.search")}
            className="grid size-10 place-items-center text-brand-600"
          >
            <Search className="size-6" strokeWidth={2.25} aria-hidden />
          </Link>
          <Suspense fallback={<div className="size-9" />}>
            <LocaleSwitcher current={locale} />
          </Suspense>
        </div>
      </div>

    </header>
  );
}
