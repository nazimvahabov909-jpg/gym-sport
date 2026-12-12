"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { saveSettings, type SettingsInput } from "@/app/actions/admin";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/admin/ui";
import { Field, Input } from "@/components/admin/fields";
import { SingleImageField } from "@/components/admin/ImageUploader";

export function SettingsForm({ initial }: { initial: SettingsInput }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [message, setMessage] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const patch = (next: Partial<SettingsInput>) => setValue((v) => ({ ...v, ...next }));

  return (
    <div className="max-w-2xl space-y-6">
      <Card className="p-5">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">
          Логотип и иконка
        </h2>
        <p className="mt-1 text-xs text-ink-400">
          PNG с прозрачным фоном или SVG. Логотип показывается в шапке и подвале,
          иконка — во вкладке браузера и на экране телефона. Если поле пустое,
          используется стандартный логотип United Sport.
        </p>
        <div className="mt-4 grid gap-5">
          <SingleImageField
            label="Логотип (шапка сайта)"
            value={value.logo ?? ""}
            onChange={(url) => patch({ logo: url })}
          />
          <SingleImageField
            label="Логотип в подвале — необязательно, по умолчанию как в шапке"
            value={value.logoFooter ?? ""}
            onChange={(url) => patch({ logoFooter: url })}
          />
          <SingleImageField
            label="Иконка сайта (квадратная, от 180×180)"
            value={value.favicon ?? ""}
            onChange={(url) => patch({ favicon: url })}
          />
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">
          Контакты
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Телефон *">
            <Input value={value.phone} onChange={(e) => patch({ phone: e.target.value })} />
          </Field>
          <Field label="Второй телефон">
            <Input
              value={value.phoneSecondary ?? ""}
              onChange={(e) => patch({ phoneSecondary: e.target.value })}
            />
          </Field>
          <Field label="E-mail *">
            <Input type="email" value={value.email} onChange={(e) => patch({ email: e.target.value })} />
          </Field>
          <Field label="Часы работы">
            <Input
              value={value.workingHours}
              onChange={(e) => patch({ workingHours: e.target.value })}
            />
          </Field>
          <Field label="Адрес" className="sm:col-span-2">
            <Input value={value.address} onChange={(e) => patch({ address: e.target.value })} />
          </Field>
          <Field label="Валюта *" hint="Трёхбуквенный код: UZS, USD, AZN…">
            <Input
              value={value.currency}
              maxLength={3}
              onChange={(e) => patch({ currency: e.target.value.toUpperCase() })}
            />
          </Field>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">
          Социальные сети
        </h2>
        <p className="mt-1 text-xs text-ink-400">
          Заполненные сети показываются в шапке, в мобильном меню и в подвале сайта; пустые скрываются
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Telegram">
            <Input
              value={value.telegram ?? ""}
              placeholder="https://t.me/…"
              onChange={(e) => patch({ telegram: e.target.value })}
            />
          </Field>
          <Field label="Instagram">
            <Input
              value={value.instagram ?? ""}
              placeholder="https://instagram.com/…"
              onChange={(e) => patch({ instagram: e.target.value })}
            />
          </Field>
          <Field label="Facebook">
            <Input
              value={value.facebook ?? ""}
              placeholder="https://facebook.com/…"
              onChange={(e) => patch({ facebook: e.target.value })}
            />
          </Field>
          <Field label="YouTube">
            <Input
              value={value.youtube ?? ""}
              placeholder="https://youtube.com/…"
              onChange={(e) => patch({ youtube: e.target.value })}
            />
          </Field>
          <Field label="TikTok">
            <Input
              value={value.tiktok ?? ""}
              placeholder="https://tiktok.com/@…"
              onChange={(e) => patch({ tiktok: e.target.value })}
            />
          </Field>
          <Field label="WhatsApp" hint="Ссылка или просто номер телефона">
            <Input
              value={value.whatsapp ?? ""}
              placeholder="+998 90 123 45 67"
              onChange={(e) => patch({ whatsapp: e.target.value })}
            />
          </Field>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">
          Видео на главной
        </h2>
        <p className="mt-1 text-xs text-ink-400">
          MP4 (H.264), без звука, до ~10 МБ. Путь к файлу в /public (например
          /media/hero/hero.mp4) или полная ссылка. Пока поле пустое, в шапке
          главной показываются слайды.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Видео для компьютера" hint="Горизонтальное, 16:9">
            <Input
              value={value.heroVideo ?? ""}
              placeholder="/media/hero/hero.mp4"
              onChange={(e) => patch({ heroVideo: e.target.value })}
            />
          </Field>
          <Field label="Видео для телефона" hint="Вертикальное, 9:16 — необязательно">
            <Input
              value={value.heroVideoMobile ?? ""}
              placeholder="/media/hero/hero-mobile.mp4"
              onChange={(e) => patch({ heroVideoMobile: e.target.value })}
            />
          </Field>
        </div>
      </Card>

      <div className="flex items-center gap-4">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              setMessage(null);
              const result = await saveSettings(value);
              if (!result.ok) {
                setMessage({ tone: "bad", text: result.error });
                return;
              }
              setMessage({ tone: "ok", text: "Настройки сохранены" });
              router.refresh();
            })
          }
          className={buttonClass("primary", "lg")}
        >
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
          Сохранить
        </button>
        {message ? (
          <span
            className={`flex items-center gap-1.5 text-sm font-semibold ${
              message.tone === "ok" ? "text-emerald-600" : "text-brand-600"
            }`}
          >
            {message.tone === "ok" ? <Check className="size-4" aria-hidden /> : null}
            {message.text}
          </span>
        ) : null}
      </div>
    </div>
  );
}
