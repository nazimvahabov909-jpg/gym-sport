import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Heart, User } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { db } from "@/lib/db";
import { getCurrentCustomer } from "@/lib/auth";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LogoutButton } from "@/components/account/LogoutButton";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return { title: t("account.title"), robots: { index: false, follow: false } };
}

export default async function AccountPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const customer = await getCurrentCustomer();
  if (!customer) redirect(`/${locale}/account/login`);

  const [t, wishlistCount] = await Promise.all([
    getTranslations(),
    db.wishlistItem.count({ where: { customerId: customer.id } }),
  ]);

  return (
    <div className="container-page pb-16">
      <Breadcrumbs items={[{ name: t("account.title") }]} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl h-display md:text-4xl">{t("account.title")}</h1>
          <p className="mt-2 text-sm text-ink-500">
            {customer.firstName} {customer.lastName ?? ""} · {customer.email}
          </p>
        </div>
        <LogoutButton label={t("account.logout")} />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {[
          { Icon: Heart, label: t("nav.wishlist"), value: wishlistCount, href: "/account/wishlist" },
          { Icon: User, label: t("account.profile"), value: null, href: "/account" },
        ].map(({ Icon, label, value, href }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center gap-4 rounded-card border border-ink-100 p-5 transition hover:border-ink-300"
          >
            <span className="grid size-11 place-items-center rounded-full bg-ink-50 text-brand-600">
              <Icon className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-semibold text-ink-900">{label}</span>
              {value !== null ? (
                <span className="block text-xs text-ink-500">{value}</span>
              ) : null}
            </span>
          </Link>
        ))}
      </div>

    </div>
  );
}
