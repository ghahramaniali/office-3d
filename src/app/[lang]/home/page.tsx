import { Header } from "@/components/layout/Header";
import { BuildingStack } from "@/components/building/BuildingStack";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { isLocale } from "@/i18n/config";
import { formatMessage } from "@/i18n/format";
import { getDictionary } from "@/i18n/get-dictionary";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return {
    title: formatMessage(dictionary.meta.home, {
      name: dictionary.company.name,
    }),
  };
}

export default function AppPage() {
  return (
    <RequireAuth>
      <Header />
      <BuildingStack />
    </RequireAuth>
  );
}
