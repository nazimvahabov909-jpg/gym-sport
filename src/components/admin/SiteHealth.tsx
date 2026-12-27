import Link from "next/link";
import { ArrowRight, CircleAlert, CircleCheck } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentAdmin, verifyPassword } from "@/lib/auth";
import { siteUrl } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { locales } from "@/i18n/routing";
import { Card } from "@/components/admin/ui";

/** The password the seed and the setup guide use; anyone who reads them knows it. */
const DEFAULT_PASSWORD = "admin123";

type Check = { ok: boolean; title: string; text: string; href?: string };

async function runChecks(): Promise<Check[]> {
  const blank = { OR: [{ description: null }, { description: "" }] };
  const locale = { in: [...locales] };
  const isActive = true;

  const [settings, me, noDescription, noSpecs, noPhoto, categories, brands] = await Promise.all([
    getSettings(),
    getCurrentAdmin(),
    db.product.count({ where: { isActive, translations: { some: { locale, ...blank } } } }),
    db.product.count({ where: { isActive, specs: { none: {} } } }),
    db.product.count({ where: { isActive, images: { none: {} } } }),
    db.category.count({ where: { isActive, translations: { some: { locale, ...blank } } } }),
    db.brand.count({
      where: { isActive, NOT: { translations: { some: { description: { not: null }, NOT: { description: "" } } } } },
    }),
  ]);
  const account = me
    ? await db.adminUser.findUnique({ where: { id: me.id }, select: { passwordHash: true } })
    : null;
  const weakPassword = account ? await verifyPassword(DEFAULT_PASSWORD, account.passwordHash) : false;

  const temporaryDomain = /localhost|hostingersite\.com/.test(siteUrl());
  const socials = [settings.telegram, settings.instagram, settings.facebook, settings.youtube, settings.tiktok];

  return [
    {
      ok: !weakPassword,
      title: "Пароль администратора",
      text: weakPassword ? "Стоит стандартный пароль из инструкции — смените его сейчас" : "Стандартный пароль сменён",
      href: "/admin/profile",
    },
    {
      ok: !temporaryDomain,
      title: "Домен",
      text: temporaryDomain
        ? "Сайт на временном адресе: Google его не индексирует. Подключите свой домен (DEPLOY.md)"
        : siteUrl(),
    },
    {
      ok: noDescription === 0,
      title: "Описания товаров",
      text: noDescription ? `Без описания хотя бы на одном языке: ${noDescription}` : "Есть у всех товаров",
      href: "/admin/products?state=nodesc",
    },
    {
      ok: noSpecs === 0,
      title: "Характеристики",
      text: noSpecs ? `Товаров без характеристик: ${noSpecs}` : "Есть у всех товаров",
      href: "/admin/products?state=nospecs",
    },
    {
      ok: noPhoto === 0,
      title: "Фотографии",
      text: noPhoto ? `Товаров без фото: ${noPhoto}` : "Есть у всех товаров",
      href: "/admin/products?state=nophoto",
    },
    {
      ok: categories === 0,
      title: "Тексты категорий",
      text: categories ? `Категорий без описания: ${categories}` : "Есть у всех категорий",
      href: "/admin/categories",
    },
    {
      ok: brands === 0,
      title: "Тексты брендов",
      text: brands ? `Брендов без описания: ${brands}` : "Есть у всех брендов",
      href: "/admin/brands",
    },
    {
      ok: settings.latitude !== null && settings.longitude !== null,
      title: "Адрес на карте",
      text:
        settings.latitude !== null && settings.longitude !== null
          ? "Координаты указаны"
          : "Укажите точный адрес и координаты — без них сайт слабее в поиске «рядом»",
      href: "/admin/settings",
    },
    {
      ok: socials.some(Boolean),
      title: "Соцсети",
      text: socials.some(Boolean) ? "Указаны" : "Не указана ни одна сеть",
      href: "/admin/settings",
    },
    {
      ok: Boolean(settings.googleVerification || settings.yandexVerification),
      title: "Search Console и Вебмастер",
      text:
        settings.googleVerification || settings.yandexVerification
          ? "Код подтверждения указан"
          : "Код подтверждения не указан (если подтверждали через DNS — всё в порядке)",
      href: "/admin/settings",
    },
  ];
}

/** What still keeps the site from ranking well, with a link to where it is fixed. */
export async function SiteHealth() {
  const checks = await runChecks();
  const done = checks.filter((c) => c.ok).length;

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">
          SEO и готовность сайта
        </h2>
        <span className="text-xs font-semibold text-ink-500">
          {done} из {checks.length}
        </span>
      </div>
      <Card>
        <ul className="divide-y divide-ink-100">
          {[...checks].sort((a, b) => Number(a.ok) - Number(b.ok)).map((check) => {
            const body = (
              <>
                {check.ok ? (
                  <CircleCheck className="size-5 shrink-0 text-emerald-600" aria-label="Готово" />
                ) : (
                  <CircleAlert className="size-5 shrink-0 text-amber-600" aria-label="Нужно заполнить" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{check.title}</span>
                  <span className="block text-xs text-ink-500">{check.text}</span>
                </span>
                {check.href && !check.ok ? <ArrowRight className="size-4 shrink-0 text-ink-400" aria-hidden /> : null}
              </>
            );
            return (
              <li key={check.title}>
                {check.href && !check.ok ? (
                  <Link href={check.href} className="flex items-center gap-3 px-4 py-3 transition hover:bg-ink-50">
                    {body}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-3">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </section>
  );
}
