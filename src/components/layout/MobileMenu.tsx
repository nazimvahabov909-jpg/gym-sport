"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Mail, Menu, Phone, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { categoryImage } from "@/lib/category-image";
import type { CategoryNode } from "@/lib/queries/catalog";
import { SearchForm } from "./SearchForm";

type Labels = {
  menu: string;
  close: string;
  back: string;
  search: string;
  searchPlaceholder: string;
  catalog: string;
  brands: string;
  blog: string;
  about: string;
  contacts: string;
  account: string;
  wishlist: string;
  viewAll: string;
};

const ROW =
  "flex w-full items-center justify-between gap-3 border-b border-ink-100 px-5 py-4 " +
  "font-display text-[15px] font-semibold uppercase tracking-[0.04em] transition hover:text-brand-600";

const CATEGORY_ROW =
  "flex w-full items-center gap-3.5 border-b border-ink-100 px-5 py-2.5 text-left " +
  "text-[15px] font-semibold text-ink-900 transition hover:text-brand-600";

function CategoryLabel({ category }: { category: CategoryNode }) {
  const image = categoryImage(category);
  return (
    <>
      <span className="relative size-11 shrink-0">
        {image ? <Image src={image} alt="" fill sizes="44px" className="object-contain" /> : null}
      </span>
      <span className="min-w-0 flex-1 leading-snug">{category.name}</span>
      <span className="shrink-0 text-xs font-medium text-ink-500">{category.productCount}</span>
    </>
  );
}

/**
 * The phone menu: a panel from the left. The catalogue comes first, each
 * category with its picture and count, then the other pages; sub-sections that slide in as their own panel with a
 * "Back" row — rather than accordions that push everything down.
 */
export function MobileMenu({
  categories,
  labels,
  phone,
  email,
  socials,
}: {
  categories: CategoryNode[];
  labels: Labels;
  phone: string;
  email: string;
  /** Rendered on the server (SocialLinks) and dropped in above the contact buttons. */
  socials?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<CategoryNode | null>(null);

  // A drawer that scrolls the page behind it feels broken on iOS.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setSection(null);
  };

  const pages = [
    { href: "/brands", label: labels.brands },
    { href: "/blog", label: labels.blog },
    { href: "/info/about", label: labels.about },
    { href: "/contacts", label: labels.contacts },
  ];

  // The header is sticky with its own stacking context; a portal lifts the
  // drawer out to <body>, where `inset-0` means the viewport again.
  const drawer = open ? (
    <div className="fixed inset-0 z-[70] lg:hidden">
      <div className="absolute inset-0 bg-black/50" onClick={close} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={labels.menu}
        className="absolute inset-y-0 left-0 flex w-[min(24rem,92vw)] flex-col overflow-hidden bg-white shadow-pop"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-ink-100 px-5">
          <span className="font-display text-sm font-bold uppercase tracking-[0.16em] text-ink-900">
            {labels.menu}
          </span>
          <button
            type="button"
            onClick={close}
            aria-label={labels.close}
            className="-mr-2 grid size-10 place-items-center text-brand-600"
          >
            <X className="size-6" aria-hidden />
          </button>
        </div>

        <div className="shrink-0 border-b border-ink-100 px-5 py-4">
          <SearchForm label={labels.search} placeholder={labels.searchPlaceholder} onDone={close} />
        </div>

        {/* Two panels side by side; the track slides to show the sub-menu. */}
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <div
            className={`flex h-full w-[200%] transition-transform duration-300 ease-out ${
              section ? "-translate-x-1/2" : ""
            }`}
          >
            <nav className="h-full w-1/2 overflow-y-auto overscroll-contain" aria-label={labels.catalog}>
              <ul className="text-ink-900">
                <li>
                  <Link href="/catalog" onClick={close} className={ROW}>
                    {labels.catalog}
                    <span className="shrink-0 text-xs text-brand-700">{labels.viewAll}</span>
                  </Link>
                </li>
                {categories.map((category) => (
                  <li key={category.id}>
                    {category.children.length ? (
                      <button
                        type="button"
                        onClick={() => setSection(category)}
                        aria-expanded={section?.id === category.id}
                        className={CATEGORY_ROW}
                      >
                        <CategoryLabel category={category} />
                        <ChevronRight className="size-5 shrink-0 text-brand-600" aria-hidden />
                      </button>
                    ) : (
                      <Link href={`/catalog/${category.slug}`} onClick={close} className={CATEGORY_ROW}>
                        <CategoryLabel category={category} />
                      </Link>
                    )}
                  </li>
                ))}
                {pages.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={close} className={ROW}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <ul className="px-5 py-4">
                {[
                  { href: "/account", label: labels.account },
                  { href: "/account/wishlist", label: labels.wishlist },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={close}
                      className="block py-2 text-sm font-medium uppercase tracking-wide text-ink-600 transition hover:text-brand-600"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="h-full w-1/2 overflow-y-auto overscroll-contain" aria-hidden={!section}>
              {section ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSection(null)}
                    className="flex w-full items-center gap-2 border-b border-ink-100 bg-ink-50 px-5 py-4 font-display text-sm font-semibold uppercase tracking-[0.06em] text-ink-700"
                  >
                    <ChevronLeft className="size-5 text-brand-600" aria-hidden />
                    {labels.back}
                  </button>
                  <Link
                    href={`/catalog/${section.slug}`}
                    onClick={close}
                    className={`${ROW} text-brand-700`}
                  >
                    {section.name} — {labels.viewAll}
                  </Link>
                  <ul>
                    {section.children.map((child) => (
                      <li key={child.id}>
                        <Link
                          href={`/catalog/${child.slug}`}
                          onClick={close}
                          className={CATEGORY_ROW}
                        >
                          <CategoryLabel category={child} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          </div>
        </div>

        {socials ? <div className="shrink-0 border-t border-ink-100 px-4 py-3">{socials}</div> : null}

        <div className="grid shrink-0 grid-cols-2 border-t border-ink-100">
          <a
            href={`tel:${phone.replace(/[^+\d]/g, "")}`}
            className="flex items-center justify-center gap-2 bg-brand-600 px-3 py-4 text-sm font-semibold text-white"
          >
            <Phone className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{phone}</span>
          </a>
          <a
            href={`mailto:${email}`}
            className="flex items-center justify-center gap-2 bg-navy-800 px-3 py-4 text-sm font-semibold text-white"
          >
            <Mail className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{email}</span>
          </a>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={labels.menu}
        aria-expanded={open}
        className="-ml-2.5 -mr-1 grid size-11 shrink-0 place-items-center text-brand-600 lg:hidden"
      >
        <Menu className="size-7" strokeWidth={2} aria-hidden />
      </button>

      {typeof document === "undefined" ? null : createPortal(drawer, document.body)}
    </>
  );
}
