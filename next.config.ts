import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { DEVICE_SIZES, IMAGE_SIZES } from "./src/lib/image-sizes";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  images: {
    // See the loader for why the built-in optimizer is not used.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    // Tight ladder tuned for the card/gallery sizes the storefront actually uses.
    deviceSizes: DEVICE_SIZES,
    imageSizes: IMAGE_SIZES,
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
    // Prerendering opens database connections from every build worker. On a
    // big build host Next starts one worker per core (52 on the deploy box),
    // which multiplied by the pool size outran the shared MySQL connection cap
    // and the server reset the sockets (EPIPE). A few workers keep the total
    // under the cap; BUILD_CPUS overrides it where the database allows more.
    cpus: Number(process.env.BUILD_CPUS ?? 4),
    staticGenerationMaxConcurrency: 8,
    // A dropped connection fails one page, not the whole build.
    staticGenerationRetryCount: 2,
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
      // Visitor accounts were removed.
      { source: "/:locale(ru|uz|en)/account/:path*", destination: "/:locale", permanent: false },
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
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // Browsers ignore this over plain http, so local work is unaffected.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
      {
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/fonts/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
