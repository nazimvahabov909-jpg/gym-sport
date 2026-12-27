import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { faqItems } from "@/lib/faq";
import { buildSafe } from "@/lib/safe-query";
import { absolute } from "@/lib/seo";
import { getLocalSettings } from "@/lib/settings";
import { getPosts } from "@/lib/queries/content";
import { getBrands, getCategoryTree, type CategoryNode } from "@/lib/queries/catalog";

/** Rebuilt hourly, so brand, catalogue and contact edits in admin flow in. */
export const revalidate = 3600;

const LOCALE = "ru";

/**
 * /llms.txt — a short Markdown brief for language models (llmstxt.org): who
 * the company is, which brands it carries, how the catalogue is organised and
 * how to reach it, each with a link. Generated from the database rather than
 * written by hand, so it never drifts from what the site actually shows.
 */
export async function GET() {
  const [t, settings, brands, categories, pages, posts] = await Promise.all([
    getTranslations({ locale: LOCALE }),
    getLocalSettings(LOCALE),
    getBrands(),
    getCategoryTree(LOCALE),
    buildSafe(
      "llms pages",
      () =>
        db.pageTranslation.findMany({
          where: { locale: LOCALE, page: { isActive: true } },
          orderBy: { page: { sortOrder: "asc" } },
          select: { title: true, slug: true },
        }),
      [],
    ),
    getPosts(LOCALE, 20),
  ]);

  const link = (path: string) => absolute(`/${LOCALE}${path}`);
  const category = (c: CategoryNode, depth: number): string[] => [
    `${"  ".repeat(depth)}- [${c.name}](${link(`/catalog/${c.slug}`)}): ${t("catalog.productCount", { count: c.productCount })}`,
    ...c.children.map((child) => category(child, depth + 1)).flat(),
  ];

  const socials = [
    ["Telegram", settings.telegram],
    ["Instagram", settings.instagram],
    ["Facebook", settings.facebook],
    ["YouTube", settings.youtube],
    ["TikTok", settings.tiktok],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  const lines = [
    "# United Sport",
    "",
    "> Поставщик профессионального фитнес-оборудования в Узбекистане: кардио- и силовые " +
      "тренажёры, свободные веса и аксессуары для фитнес-клубов, отелей, корпоративных и домашних " +
      "залов. Комплектация залов под ключ: подбор и планировка оборудования, поставка, монтаж, " +
      "гарантийный и сервисный ремонт.",
    "",
    "Сайт работает на русском (/ru), узбекском (/uz) и английском (/en) языках. Цены " +
      "сообщаются по запросу — на странице каждого товара есть кнопка «Узнать цену».",
    "",
    "## Бренды",
    "",
    ...brands.map((b) =>
      b._count.products
        ? `- [${b.name}](${link(`/brands/${b.slug}`)}): ${t("catalog.productCount", { count: b._count.products })}`
        : `- ${b.name}`,
    ),
    "",
    "## Каталог",
    "",
    `- [Весь каталог](${link("/catalog")})`,
    ...categories.map((c) => category(c, 0)).flat(),
    "",
    "## Контакты",
    "",
    `- Телефон: ${settings.phone}`,
    ...(settings.phoneSecondary ? [`- Телефон: ${settings.phoneSecondary}`] : []),
    `- E-mail: ${settings.email}`,
    `- Адрес: ${settings.address}`,
    `- Часы работы: ${settings.workingHours}`,
    ...socials.map(([name, url]) => `- ${name}: ${url}`),
    ...(settings.mapUrl ? [`- Карта: ${settings.mapUrl}`] : []),
    `- [Страница контактов](${link("/contacts")})`,
    "",
    `## ${t("faq.title")}`,
    "",
    ...faqItems(t).flatMap((item) => [`### ${item.question}`, "", item.answer, ""]),
    "## Подробнее",
    "",
    ...pages.map((p) => `- [${p.title}](${link(`/info/${p.slug}`)})`),
    `- [Блог: статьи об оборудовании и открытии залов](${link("/blog")})`,
    ...posts.map((p) => `- [${p.title}](${link(`/blog/${p.slug}`)})${p.excerpt ? `: ${p.excerpt}` : ""}`),
    "",
    "## Другие языки",
    "",
    `- [O‘zbekcha](${absolute("/uz")})`,
    `- [English](${absolute("/en")})`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
