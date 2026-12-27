"use client";

import { Building2, House, LayoutGrid, Phone, User } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useSession } from "./SessionProvider";

type Labels = { nav: string; home: string; catalog: string; brands: string; account: string; contacts: string };

/** Fixed tab bar on phones and tablets: the main sections are one tap away. */
export function BottomNav({ labels }: { labels: Labels }) {
  const pathname = usePathname();
  const { signedIn } = useSession();

  const items = [
    { href: "/", match: ["/"], label: labels.home, Icon: House },
    { href: "/catalog", match: ["/catalog", "/product"], label: labels.catalog, Icon: LayoutGrid },
    { href: "/brands", match: ["/brands"], label: labels.brands, Icon: Building2 },
    {
      href: signedIn ? "/account" : "/account/login",
      match: ["/account"],
      label: labels.account,
      Icon: User,
    },
    { href: "/contacts", match: ["/contacts"], label: labels.contacts, Icon: Phone },
  ];

  return (
    <nav
      aria-label={labels.nav}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid h-[var(--bottom-nav)] max-w-xl grid-cols-5">
        {items.map(({ href, match, label, Icon }) => {
          const active = match.some(
            (path) => pathname === path || (path !== "/" && pathname.startsWith(`${path}/`)),
          );
          return (
            <li key={match[0]} className="min-w-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-[10px] font-semibold tracking-tight ${
                  active ? "text-brand-700" : "text-ink-600"
                }`}
              >
                <Icon className="size-[1.375rem]" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
                <span className="max-w-full truncate px-0.5">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
