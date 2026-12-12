import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata = { title: "Настройки" };

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  // The stored shape uses null for "not set"; the form inputs want "".
  const initial = {
    ...settings,
    phoneSecondary: settings.phoneSecondary ?? "",
    telegram: settings.telegram ?? "",
    instagram: settings.instagram ?? "",
    facebook: settings.facebook ?? "",
    youtube: settings.youtube ?? "",
    tiktok: settings.tiktok ?? "",
    whatsapp: settings.whatsapp ?? "",
    heroVideo: settings.heroVideo ?? "",
    heroVideoMobile: settings.heroVideoMobile ?? "",
    logo: settings.logo ?? "",
    logoFooter: settings.logoFooter ?? "",
    favicon: settings.favicon ?? "",
  };

  return (
    <>
      <PageHeader
        title="Настройки сайта"
        description="Логотип, контакты, видео и валюта — общие для всех языков сайта"
      />
      <SettingsForm initial={initial} />
    </>
  );
}
