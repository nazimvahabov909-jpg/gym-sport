import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

const intl = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const { pathname, searchParams, search } = request.nextUrl;

  // Addresses of the old OpenCart shop: `/index.php?route=…` or `/?route=…`.
  // Hand them to the legacy route, which 301s each to its new page.
  if (pathname === "/index.php" || (pathname === "/" && searchParams.has("route"))) {
    return NextResponse.rewrite(new URL(`/api/legacy${search}`, request.url));
  }

  return intl(request);
}

export const config = {
  // Everything except the admin area, API routes, static files and media —
  // plus the old shop's /index.php, which the dot rule would otherwise skip.
  matcher: ["/((?!admin|api|_next|_vercel|media|.*\\..*).*)", "/index.php"],
};
