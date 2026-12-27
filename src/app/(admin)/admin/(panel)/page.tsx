import Link from "next/link";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { SiteHealth } from "@/components/admin/SiteHealth";
import { Card, EmptyState, PageHeader, Stat, StatusBadge } from "@/components/admin/ui";
import { LEAD_STATUS_LABELS, LEAD_TYPE_LABELS } from "@/lib/admin/labels";

export const metadata = { title: "Обзор" };

export default async function AdminDashboard() {
  const [counts, recentLeads] = await Promise.all([
    Promise.all([
      db.lead.count({ where: { status: "NEW" } }),
      db.lead.count(),
      db.product.count({ where: { isActive: true } }),
      db.category.count({ where: { isActive: true } }),
      db.brand.count({ where: { isActive: true } }),
    ]),
    db.lead.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, name: true, phone: true, type: true, status: true, createdAt: true },
    }),
  ]);

  const [newLeads, totalLeads, activeProducts, categories, brands] = counts;

  return (
    <>
      <PageHeader title="Обзор" description="Заявки с сайта и состояние каталога" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Новые заявки" value={newLeads} href="/admin/leads?status=NEW" accent={newLeads > 0} />
        <Stat label="Всего заявок" value={totalLeads} href="/admin/leads" />
        <Stat label="Активных товаров" value={activeProducts} href="/admin/products" />
        <Stat label="Категорий" value={categories} href="/admin/categories" />
        <Stat label="Брендов" value={brands} href="/admin/brands" />
      </div>

      <div className="mt-8 grid items-start gap-8 xl:grid-cols-2">
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">
            Последние заявки
          </h2>
          <Link href="/admin/leads" className="text-xs font-semibold text-brand-600 hover:underline">
            Все заявки
          </Link>
        </div>

        {recentLeads.length === 0 ? (
          <EmptyState title="Заявок пока нет" />
        ) : (
          <Card>
            <ul className="divide-y divide-ink-100">
              {recentLeads.map((lead) => (
                <li key={lead.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{lead.name}</p>
                    <p className="text-xs text-ink-400">
                      {lead.phone} · {LEAD_TYPE_LABELS[lead.type]} · {formatDateTime(lead.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={lead.status} label={LEAD_STATUS_LABELS[lead.status]} />
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <SiteHealth />
      </div>
    </>
  );
}
