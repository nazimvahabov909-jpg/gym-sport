import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata = { title: "Настройки" };

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  // The stored shape uses null for "not set"; the form inputs want "".
  const initial = {
    phone: settings.phone,
    email: settings.email,
    address: settings.address,
    addressUz: settings.addressUz ?? "",
    addressEn: settings.addressEn ?? "",
    workingHours: settings.workingHours,
    workingHoursUz: settings.workingHoursUz ?? "",
    workingHoursEn: settings.workingHoursEn ?? "",
    city: settings.city,
    latitude: settings.latitude?.toString() ?? "",
    longitude: settings.longitude?.toString() ?? "",
    mapUrl: settings.mapUrl ?? "",
    googleVerification: settings.googleVerification ?? "",
    yandexVerification: settings.yandexVerification ?? "",
    bingVerification: settings.bingVerification ?? "",
    currency: settings.currency,
    phoneSecondary: settings.phoneSecondary ?? "",
    telegram: settings.telegram ?? "",
    instagram: settings.instagram ?? "",
    facebook: settings.facebook ?? "",
    youtube: settings.youtube ?? "",
    tiktok: settings.tiktok ?? "",
    whatsapp: settings.whatsapp ?? "",
  };

  return (
    <>
      <PageHeader
        title="Настройки сайта"
        description="Контакты, адрес на карте, соцсети и подключение поисковых систем"
      />
      <SettingsForm initial={initial} />
    </>
  );
}
