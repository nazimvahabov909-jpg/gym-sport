import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { ProfileForm } from "@/components/admin/ProfileForm";

export const metadata = { title: "Профиль" };

export default async function AdminProfilePage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  return (
    <>
      <PageHeader title="Профиль" description="Логин и пароль для входа в админку" />
      <ProfileForm initial={{ name: admin.name, email: admin.email }} />
    </>
  );
}
