/**
 * The site logo, as set in Admin → Настройки. A plain <img>: the admin may
 * upload any size or an SVG, so there are no fixed dimensions to give
 * next/image, and the height classes alone decide how big it renders.
 */
export function SiteLogo({
  src,
  className,
  priority = false,
}: {
  src: string | null;
  className?: string;
  priority?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src || "/media/site/united-sport.png"}
      alt="United Sport"
      className={className}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      loading={priority ? "eager" : "lazy"}
    />
  );
}
