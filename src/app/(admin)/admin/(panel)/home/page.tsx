import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/admin/ui";
import { HomeForm } from "@/components/admin/HomeForm";

export const metadata = { title: "Главная страница" };

export default async function AdminHomePage() {
  const s = await getSettings();

  // Stored nulls mean "not set"; the inputs want "".
  const initial = {
    heroVideo: s.heroVideo ?? "",
    heroVideoMobile: s.heroVideoMobile ?? "",
    heroPoster: s.heroPoster ?? "",
    heroPosterMobile: s.heroPosterMobile ?? "",
    statsModels: s.statsModels ?? "",
    statsBrands: s.statsBrands ?? "",
    statsYears: s.statsYears ?? "",
    statsImage: s.statsImage ?? "",
    turnkeyImage: s.turnkeyImage ?? "",
    ogImage: s.ogImage ?? "",
  };

  return (
    <>
      <PageHeader
        title="Главная страница"
        description="Видео, цифры и фотографии главной. Тексты всех блоков — в разделе «Тексты сайта»."
      />
      <HomeForm initial={initial} />
    </>
  );
}
