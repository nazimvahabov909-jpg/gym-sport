import Image from "next/image";

/**
 * The Core Health & Fitness family, as in the logo strip on corehandf.com.
 * Files live in /public/media/brands/core; width/height are the files' own.
 */
const CORE_BRANDS = [
  { name: "StairMaster", src: "/media/brands/core/stairmaster.png", width: 348, height: 79 },
  { name: "Schwinn", src: "/media/brands/core/schwinn.png", width: 579, height: 120 },
  { name: "Nautilus", src: "/media/brands/core/nautilus.png", width: 824, height: 120 },
  { name: "Star Trac", src: "/media/brands/core/star-trac.png", width: 300, height: 34 },
  { name: "Throwdown", src: "/media/brands/core/throwdown.png", width: 194, height: 31 },
  { name: "Wexer", src: "/media/brands/core/wexer.png", width: 544, height: 120 },
  { name: "Gym Rax", src: "/media/brands/core/gymrax.png", width: 377, height: 120 },
];

/** Aspect ratio that gets the base height; wider logos shrink, squarer ones grow. */
const REFERENCE_ASPECT = 4.5;

/**
 * Endless logo carousel under the hero. Equal heights would let the long,
 * thin wordmarks (Star Trac) dwarf the compact ones (Gym Rax), so each logo is
 * scaled by the square root of its aspect ratio to give them similar visual
 * weight. The set is rendered twice and the track slides half its width, so
 * the loop has no seam and needs no JavaScript.
 */
export function BrandCarousel({ label }: { label: string }) {
  const loop = [...CORE_BRANDS, ...CORE_BRANDS];

  return (
    <section
      aria-label={label}
      className="relative overflow-hidden border-b border-ink-100 bg-white py-7 [--logo-h:2.25rem] md:py-10 md:[--logo-h:3.75rem]"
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
          const scale = Math.sqrt(REFERENCE_ASPECT / (brand.width / brand.height));
          return (
            <li key={`${brand.name}-${i}`} aria-hidden={i >= CORE_BRANDS.length} className="shrink-0">
              <Image
                src={brand.src}
                alt={i >= CORE_BRANDS.length ? "" : brand.name}
                width={brand.width}
                height={brand.height}
                sizes="320px"
                className="w-auto max-w-none"
                style={{ height: `calc(var(--logo-h) * ${scale.toFixed(3)})` }}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
