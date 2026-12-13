"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { saveProfile } from "@/app/actions/admin-profile";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/admin/ui";
import { Field, Input } from "@/components/admin/fields";

export function ProfileForm({ initial }: { initial: { name: string; email: string } }) {
  const router = useRouter();
  const [value, setValue] = useState({
    ...initial,
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState<{ tone: "ok" | "bad"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const patch = (next: Partial<typeof value>) => setValue((v) => ({ ...v, ...next }));

  return (
    <form
      className="max-w-xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          setMessage(null);
          const result = await saveProfile(value);
          if (!result.ok) {
            setMessage({ tone: "bad", text: result.error });
            return;
          }
          setValue((v) => ({ ...v, currentPassword: "", newPassword: "", confirmPassword: "" }));
          setMessage({ tone: "ok", text: "Профиль сохранён" });
          router.refresh();
        });
      }}
    >
      <Card className="p-5">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">Вход</h2>
        <div className="mt-4 grid gap-4">
          <Field label="Имя (видно только в админке)">
            <Input value={value.name} autoComplete="name" onChange={(e) => patch({ name: e.target.value })} />
          </Field>
          <Field label="E-mail для входа">
            <Input
              type="email"
              value={value.email}
              autoComplete="username"
              onChange={(e) => patch({ email: e.target.value })}
            />
          </Field>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-sm font-bold uppercase tracking-wider text-ink-500">Новый пароль</h2>
        <p className="mt-1 text-xs text-ink-400">Оставьте пустым, если пароль менять не нужно. Не короче 8 символов.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Новый пароль">
            <Input
              type="password"
              value={value.newPassword}
              autoComplete="new-password"
              onChange={(e) => patch({ newPassword: e.target.value })}
            />
          </Field>
          <Field label="Повторите новый пароль">
            <Input
              type="password"
              value={value.confirmPassword}
              autoComplete="new-password"
              onChange={(e) => patch({ confirmPassword: e.target.value })}
            />
          </Field>
        </div>
      </Card>

      <Card className="p-5">
        <Field label="Текущий пароль — для подтверждения *">
          <Input
            type="password"
            required
            value={value.currentPassword}
            autoComplete="current-password"
            onChange={(e) => patch({ currentPassword: e.target.value })}
          />
        </Field>
      </Card>

      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className={buttonClass("primary", "lg")}>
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
    </form>
  );
}
