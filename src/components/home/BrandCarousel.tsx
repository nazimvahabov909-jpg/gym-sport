import Image from "next/image";
import { Link } from "@/i18n/navigation";

export type CarouselBrand = { id: number; name: string; slug: string; logo: string | null };

/** Below this many logos one pass is narrower than a wide screen; repeat it. */
const MIN_PER_PASS = 8;

/**
 * Endless logo carousel under the hero, fed by the brands in the database —
 * add, reorder or hide one in Admin → Бренды and the carousel follows.
 *
 * Logos come in any shape, so each is drawn at one height with a capped width:
 * compact marks fill the height, long thin wordmarks hit the cap and come out
 * shorter, which keeps their visual weight roughly even. The pass is rendered
 * twice and the track slides half its width, so the loop has no seam and
 * needs no JavaScript.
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
      className="relative overflow-hidden border-b border-ink-100 bg-white py-7 md:py-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-white to-transparent md:w-32"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-white to-transparent md:w-32"
      />

      <ul className="flex w-max items-center gap-10 animate-[var(--animate-marquee)] hover:[animation-play-state:paused] md:gap-20">
        {loop.map((brand, i) => {
          // Only the first copy of each brand is exposed to assistive tech and Tab.
          const copy = i >= withLogos.length;
          return (
            <li key={`${brand.id}-${i}`} aria-hidden={copy} className="shrink-0">
              <Link
                href={`/brands/${brand.slug}`}
                tabIndex={copy ? -1 : undefined}
                className="flex h-9 items-center opacity-90 transition hover:opacity-100 md:h-[3.75rem]"
              >
                <Image
                  src={brand.logo}
                  alt={copy ? "" : brand.name}
                  width={320}
                  height={120}
                  sizes="(min-width: 768px) 240px, 160px"
                  className="h-full w-auto max-w-[9rem] object-contain md:max-w-[15rem]"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
