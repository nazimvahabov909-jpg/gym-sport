"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { ArrowLeft, ChevronRight, Mail, Menu, Phone, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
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
  viewAll: string;
};

const ROW =
  "flex min-h-14 w-full items-center justify-between gap-3 border-b border-ink-100 px-5 py-3 text-left " +
  "text-lg font-semibold leading-snug text-ink-900 transition active:bg-brand-50 active:text-signal-600";

/**
 * The phone menu: a full-screen sheet with a plain list of links, no pictures.
 * Catalogue sections come first, the other pages below them; a section with
 * sub-sections slides in as its own panel instead of pushing the list down.
 */
export function MobileMenu({
  categories,
  labels,
  phone,
  email,
  aboutHref,
  socials,
}: {
  categories: CategoryNode[];
  labels: Labels;
  phone: string;
  email: string;
  /** The About page in the visitor's language; null when it is switched off. */
  aboutHref: string | null;
  /** Rendered on the server (SocialLinks) and dropped in above the contact buttons. */
  socials?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<CategoryNode | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  // A drawer that scrolls the page behind it feels broken on iOS.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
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
    ...(aboutHref ? [{ href: aboutHref, label: labels.about }] : []),
    { href: "/contacts", label: labels.contacts },
  ];

  // The header is sticky with its own stacking context; a portal lifts the
  // drawer out to <body>, where `inset-0` means the viewport again.
  const drawer = open ? (
    <div className="fixed inset-0 z-[70] lg:hidden">
      <div className="absolute inset-0 bg-navy-900/60" onClick={close} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={labels.menu}
        className="menu-sheet absolute inset-y-0 left-0 flex w-full flex-col overflow-hidden bg-white shadow-pop sm:w-[26rem]"
      >
        <div className="shrink-0 bg-navy-900 px-4 pb-4 pt-3">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" onClick={close}>
              <Image src="/media/site/logo-dark.png" alt="United Sport" width={299} height={63} className="h-9 w-auto" />
            </Link>
            <button
              ref={closeButton}
              type="button"
              onClick={close}
              aria-label={labels.close}
              className="grid size-11 place-items-center rounded-full bg-white/15 text-white transition active:bg-white/30"
            >
              <X className="size-6" strokeWidth={2.5} aria-hidden />
            </button>
          </div>
          <div className="mt-3 [&_[type=submit]]:bg-signal-600">
            <SearchForm label={labels.search} placeholder={labels.searchPlaceholder} onDone={close} />
          </div>
        </div>
        <span aria-hidden className="h-1 shrink-0 bg-signal-600" />

        {/* Two panels side by side; the track slides to show the sub-menu. */}
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <div
            className={`flex h-full w-[200%] transition-transform duration-300 ease-out ${
              section ? "-translate-x-1/2" : ""
            }`}
          >
            <nav
              className="h-full w-1/2 overflow-y-auto overscroll-contain"
              aria-label={labels.catalog}
              inert={section !== null}
            >
              <ul>
                {categories.map((category) => (
                  <li key={category.id}>
                    {category.children.length ? (
                      <button
                        type="button"
                        onClick={() => setSection(category)}
                        aria-expanded={section?.id === category.id}
                        className={ROW}
                      >
                        {category.name}
                        <ChevronRight className="size-5 shrink-0 text-signal-600" strokeWidth={2.5} aria-hidden />
                      </button>
                    ) : (
                      <Link href={`/catalog/${category.slug}`} onClick={close} className={ROW}>
                        {category.name}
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
            </nav>

            <div className="h-full w-1/2 overflow-y-auto overscroll-contain" inert={section === null}>
              {section ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSection(null)}
                    className="sticky top-0 z-10 flex min-h-14 w-full items-center gap-3 border-b border-brand-100 bg-brand-50 px-5 text-left text-lg font-bold text-brand-600"
                  >
                    <ArrowLeft className="size-6 shrink-0 text-signal-600" aria-hidden />
                    <span className="sr-only">{labels.back}: </span>
                    {section.name}
                  </button>
                  <ul>
                    {section.children.map((child) => (
                      <li key={child.id}>
                        <Link href={`/catalog/${child.slug}`} onClick={close} className={ROW}>
                          {child.name}
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link
                        href={`/catalog/${section.slug}`}
                        onClick={close}
                        className={`${ROW} text-signal-600!`}
                      >
                        {labels.viewAll}
                      </Link>
                    </li>
                  </ul>
                </>
              ) : null}
            </div>
          </div>
        </div>

        {socials ? <div className="shrink-0 border-t border-ink-100 px-4 py-3">{socials}</div> : null}

        <div className="flex shrink-0 gap-2.5 border-t border-ink-100 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <a
            href={`tel:${phone.replace(/[^+\d]/g, "")}`}
            className="flex h-13 min-w-0 flex-1 items-center justify-center gap-2.5 rounded-lg bg-signal-600 px-3 text-lg font-bold text-white transition active:bg-signal-700"
          >
            <Phone className="size-5 shrink-0" aria-hidden />
            <span className="truncate">{phone}</span>
          </a>
          <a
            href={`mailto:${email}`}
            aria-label={email}
            className="grid size-13 shrink-0 place-items-center rounded-lg bg-brand-600 text-white transition active:bg-brand-700"
          >
            <Mail className="size-5" aria-hidden />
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
