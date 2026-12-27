import Image from "next/image";
import { Link } from "@/i18n/navigation";

export type CarouselBrand = { id: number; name: string; slug: string; logo: string | null };

/** Below this many logos one pass is narrower than a wide screen; repeat it. */
const MIN_PER_PASS = 8;

/**
 * Endless logo carousel under the home categories, fed by the brands in the database —
 * add, reorder or hide one in Admin → Бренды and the carousel follows.
 *
 * Logos come in any shape, so each sits centred in a cell of one fixed size:
 * compact marks fill the height, long wordmarks the width, and neighbours can
 * never touch, loaded or not. Spacing is padding inside the cell rather than a
 * gap, so the two passes are exactly half the track each and the loop has no
 * seam. Upload logos trimmed of empty margins, or they come out small.
 */
export function BrandCarousel({ brands, label }: { brands: CarouselBrand[]; label: string }) {
  const withLogos = brands.filter((b): b is CarouselBrand & { logo: string } => Boolean(b.logo));
  if (withLogos.length === 0) return null;

  const repeat = Math.ceil(MIN_PER_PASS / withLogos.length);
  const pass = Array.from({ length: repeat }, () => withLogos).flat();
  const loop = [...pass, ...pass];

  return (
    <section
      aria-label={label}
      className="relative overflow-hidden border-y border-ink-100 bg-white py-7 md:py-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-white to-transparent md:w-32"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-white to-transparent md:w-32"
      />

      <ul className="flex w-max items-center animate-[var(--animate-marquee)] hover:[animation-play-state:paused]">
        {loop.map((brand, i) => {
          // Only the first copy of each brand is exposed to assistive tech and Tab.
          const copy = i >= withLogos.length;
          return (
            <li key={`${brand.id}-${i}`} aria-hidden={copy} className="shrink-0 px-4 md:px-7">
              <Link
                href={`/brands/${brand.slug}`}
                tabIndex={copy ? -1 : undefined}
                className="relative block h-9 w-28 opacity-90 transition hover:opacity-100 md:h-14 md:w-48"
              >
                <Image
                  src={brand.logo}
                  alt={copy ? "" : brand.name}
                  fill
                  loading="eager"
                  sizes="(min-width: 768px) 192px, 112px"
                  className="object-contain"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
