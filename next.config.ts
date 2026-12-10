import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // Tight ladder tuned for the card/gallery sizes the storefront actually uses.
    deviceSizes: [360, 480, 640, 828, 1080, 1280, 1600, 1920],
    imageSizes: [64, 96, 128, 200, 256, 384],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  // The site is a catalogue with enquiries, not a shop: there is no online
  // checkout, so the old cart and checkout addresses land on the catalogue.
  async redirects() {
    return [
      // Azerbaijani was dropped; old /az links land on the Russian home page
      // (slugs differ per language, so a path-for-path mapping is not possible).
      { source: "/az", destination: "/ru", permanent: false },
      { source: "/az/:path*", destination: "/ru", permanent: false },
      { source: "/:locale(ru|uz|en)/cart", destination: "/:locale/catalog", permanent: false },
      {
        source: "/:locale(ru|uz|en)/checkout/:path*",
        destination: "/:locale/catalog",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
