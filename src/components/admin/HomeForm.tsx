"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { saveHomeSettings, type HomeSettingsInput } from "@/app/actions/admin";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/admin/ui";
import { Field, Input } from "@/components/admin/fields";
import { SingleImageField, VideoField } from "@/components/admin/ImageUploader";

type Values = { [K in keyof HomeSettingsInput]-?: string };

function CardTitle({ children, text }: { children: React.ReactNode; text?: string }) {
  return (
    <>
      <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">{children}</h2>
      {text ? <p className="mt-1 text-xs text-ink-400">{text}</p> : null}
    </>
  );
}

export function HomeForm({ initial }: { initial: Values }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [message, setMessage] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const patch = (next: Partial<Values>) => setValue((v) => ({ ...v, ...next }));

  return (
    <div className="max-w-3xl space-y-6">
      <Card className="p-5">
        <CardTitle text="MP4 (H.264) без звука, до 80 МБ. Если оба видео убрать, в шапке главной показываются слайды из раздела «Слайдер».">
          Видео в шапке
        </CardTitle>
        <div className="mt-4 grid gap-5">
          <VideoField
            label="Видео для компьютера"
            hint="Горизонтальное, 16:9, 1920×1080"
            value={value.heroVideo}
            onChange={(url) => patch({ heroVideo: url })}
          />
          <VideoField
            label="Видео для телефона"
            hint="Вертикальное, 9:16, 1080×1920. Пусто — на телефоне играет видео для компьютера"
            value={value.heroVideoMobile}
            onChange={(url) => patch({ heroVideoMobile: url })}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <SingleImageField
              label="Заставка видео (компьютер) — показывается, пока видео грузится"
              value={value.heroPoster}
              onChange={(url) => patch({ heroPoster: url })}
            />
            <SingleImageField
              label="Заставка видео (телефон)"
              value={value.heroPosterMobile}
              onChange={(url) => patch({ heroPosterMobile: url })}
            />
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <CardTitle text="Цифры в блоке со статистикой. Пустое поле — число считается по каталогу автоматически.">
          Цифры
        </CardTitle>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="Моделей" hint="Пусто — по каталогу">
            <Input
              value={value.statsModels}
              placeholder="авто"
              onChange={(e) => patch({ statsModels: e.target.value })}
            />
          </Field>
          <Field label="Брендов" hint="Пусто — по каталогу">
            <Input
              value={value.statsBrands}
              placeholder="авто"
              onChange={(e) => patch({ statsBrands: e.target.value })}
            />
          </Field>
          <Field label="Лет на рынке">
            <Input
              value={value.statsYears}
              placeholder="10+"
              onChange={(e) => patch({ statsYears: e.target.value })}
            />
          </Field>
        </div>
      </Card>

      <Card className="p-5">
        <CardTitle text="Пустое поле — берётся картинка из слайдера или категорий, как раньше.">
          Фотографии блоков
        </CardTitle>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <SingleImageField
            label="Фон блока со статистикой"
            value={value.statsImage}
            onChange={(url) => patch({ statsImage: url })}
          />
          <SingleImageField
            label="Фото блока «Под ключ»"
            value={value.turnkeyImage}
            onChange={(url) => patch({ turnkeyImage: url })}
          />
          <SingleImageField
            label="Картинка для соцсетей (когда ссылкой делятся в Telegram и др.), 1200×630"
            value={value.ogImage}
            onChange={(url) => patch({ ogImage: url })}
          />
        </div>
      </Card>

      <Link
        href="/admin/texts?group=home"
        className="flex items-center justify-between gap-3 rounded-lg border border-ink-200 bg-white px-5 py-4 text-sm font-semibold transition hover:border-brand-500 hover:text-brand-600"
      >
        Заголовки и тексты блоков главной на трёх языках
        <ArrowRight className="size-4" aria-hidden />
      </Link>

      <div className="flex items-center gap-4">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              setMessage(null);
              const result = await saveHomeSettings(value);
              if (!result.ok) {
                setMessage({ tone: "bad", text: result.error });
                return;
              }
              setMessage({ tone: "ok", text: "Сохранено" });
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
