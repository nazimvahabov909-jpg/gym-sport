"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  Building2,
  ChevronRight,
  Info,
  LayoutGrid,
  Mail,
  MapPin,
  Menu,
  Newspaper,
  Phone,
  X,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { categoryImage } from "@/lib/category-image";
import type { CategoryNode } from "@/lib/queries/catalog";
import { buttonClass } from "@/components/ui/Button";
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
  allProducts: string;
};

/** A section as a picture tile, the same look as the cards on the home page. */
const TILE =
  "relative flex h-full w-full flex-col overflow-hidden rounded-xl border-2 border-brand-100 bg-white text-left " +
  "transition active:scale-[0.98] active:border-brand-600";

function TileContent({ name, count, image }: { name: string; count?: number; image: string | null }) {
  return (
    <>
      <span className="relative isolate block h-24 w-full overflow-hidden">
        <span aria-hidden className="category-wedge -z-10" />
        {image ? (
          <Image src={image} alt="" fill sizes="50vw" className="object-contain p-2 mix-blend-multiply" />
        ) : (
          <LayoutGrid className="absolute inset-0 m-auto size-10 text-brand-600" strokeWidth={1.5} aria-hidden />
        )}
        {count === undefined ? null : (
          <span className="absolute right-2 top-2 rounded-full bg-signal-600 px-2 py-0.5 text-xs font-bold text-white">
            {count}
          </span>
        )}
      </span>
      <span className="block w-full hyphens-auto px-2.5 py-3 text-[15px] font-bold leading-tight text-ink-900 [overflow-wrap:anywhere]">
        {name}
      </span>
    </>
  );
}

/**
 * The phone menu: a full-screen sheet in the logo's colours. Sections come
 * first as picture tiles, the other pages below them; a section with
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
    { href: "/brands", label: labels.brands, Icon: Building2 },
    { href: "/blog", label: labels.blog, Icon: Newspaper },
    ...(aboutHref ? [{ href: aboutHref, label: labels.about, Icon: Info }] : []),
    { href: "/contacts", label: labels.contacts, Icon: MapPin },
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
        <div className="shrink-0 bg-brand-600 px-4 pb-4 pt-3">
          <div className="flex items-center justify-between gap-3">
            {/* The logo's indigo half needs a light ground. */}
            <Link href="/" onClick={close} className="rounded-md bg-white px-2.5 py-1.5">
              <Image src="/media/site/logo.png" alt="United Sport" width={299} height={63} className="h-7 w-auto" />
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
              className="h-full w-1/2 overflow-y-auto overscroll-contain p-4"
              aria-label={labels.catalog}
              inert={section !== null}
            >
              <ul className="grid grid-cols-2 gap-3">
                {categories.map((category) => (
                  <li key={category.id}>
                    {category.children.length ? (
                      <button
                        type="button"
                        onClick={() => setSection(category)}
                        aria-expanded={section?.id === category.id}
                        className={TILE}
                      >
                        <TileContent
                          name={category.name}
                          count={category.productCount}
                          image={categoryImage(category)}
                        />
                      </button>
                    ) : (
                      <Link href={`/catalog/${category.slug}`} onClick={close} className={TILE}>
                        <TileContent
                          name={category.name}
                          count={category.productCount}
                          image={categoryImage(category)}
                        />
                      </Link>
                    )}
                  </li>
                ))}
                {/* Evens out the grid when the number of sections is odd. */}
                <li className={categories.length % 2 ? "" : "col-span-2"}>
                  <Link href="/catalog" onClick={close} className={TILE}>
                    <TileContent name={labels.allProducts} image={null} />
                  </Link>
                </li>
              </ul>

              <ul className="mt-4">
                {pages.map(({ href, label, Icon }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={close}
                      className="flex min-h-14 items-center gap-3.5 border-b border-ink-100 text-lg font-semibold text-ink-900 transition active:text-signal-600"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">{label}</span>
                      <ChevronRight className="size-5 shrink-0 text-ink-300" aria-hidden />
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
                    className="sticky top-0 z-10 flex min-h-14 w-full items-center gap-3 border-b border-brand-100 bg-brand-50 px-4 text-left text-lg font-bold text-brand-600"
                  >
                    <ArrowLeft className="size-6 shrink-0 text-signal-600" aria-hidden />
                    <span className="sr-only">{labels.back}: </span>
                    {section.name}
                  </button>
                  <ul className="px-4 pb-4">
                    {section.children.map((child) => {
                      const image = categoryImage(child);
                      return (
                        <li key={child.id}>
                          <Link
                            href={`/catalog/${child.slug}`}
                            onClick={close}
                            className="flex items-center gap-3.5 border-b border-ink-100 py-2.5 transition active:text-signal-600"
                          >
                            <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-brand-50">
                              {image ? (
                                <Image
                                  src={image}
                                  alt=""
                                  fill
                                  sizes="56px"
                                  className="object-contain p-1 mix-blend-multiply"
                                />
                              ) : null}
                            </span>
                            <span className="min-w-0 flex-1 text-base font-semibold leading-snug">{child.name}</span>
                            <span className="shrink-0 text-sm font-bold text-signal-600">{child.productCount}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="px-4 pb-6">
                    <Link
                      href={`/catalog/${section.slug}`}
                      onClick={close}
                      className={buttonClass("secondary", "md", "w-full")}
                    >
                      {labels.viewAll}
                    </Link>
                  </div>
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
