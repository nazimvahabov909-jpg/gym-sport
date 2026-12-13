"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin/guard";

type Result = { ok: true } | { ok: false; error: string };

const schema = z
  .object({
    name: z.string().trim().min(1, "Укажите имя").max(120),
    email: z.string().trim().toLowerCase().email("Неверный e-mail").max(191),
    currentPassword: z.string().min(1, "Введите текущий пароль"),
    newPassword: z.string().max(200).optional(),
    confirmPassword: z.string().max(200).optional(),
  })
  .refine((d) => !d.newPassword || d.newPassword.length >= 8, {
    message: "Новый пароль — не короче 8 символов",
  })
  .refine((d) => (d.newPassword ?? "") === (d.confirmPassword ?? ""), {
    message: "Новый пароль и повтор не совпадают",
  });

export type ProfileInput = z.input<typeof schema>;

/** Name, e-mail and password of the signed-in admin; the current password confirms it. */
export async function saveProfile(input: ProfileInput): Promise<Result> {
  try {
    const admin = await requireAdmin();
    const parsed = schema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Проверьте поля" };
    const data = parsed.data;

    const row = await db.adminUser.findUnique({ where: { id: admin.id }, select: { passwordHash: true } });
    if (!row || !(await verifyPassword(data.currentPassword, row.passwordHash))) {
      return { ok: false, error: "Текущий пароль неверный" };
    }

    if (data.email !== admin.email) {
      const taken = await db.adminUser.findUnique({ where: { email: data.email }, select: { id: true } });
      if (taken && taken.id !== admin.id) return { ok: false, error: "Этот e-mail уже занят" };
    }

    await db.adminUser.update({
      where: { id: admin.id },
      data: {
        name: data.name,
        email: data.email,
        ...(data.newPassword ? { passwordHash: await hashPassword(data.newPassword) } : {}),
      },
    });
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch {
    return { ok: false, error: "Не удалось сохранить профиль" };
  }
}
