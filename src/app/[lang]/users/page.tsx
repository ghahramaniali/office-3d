import { Header } from "@/components/layout/Header";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { RequireAdmin } from "@/components/auth/RequireAdmin";
import { UsersManager } from "@/components/users/UsersManager";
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
    title: formatMessage(dictionary.meta.users, {
      name: dictionary.company.name,
    }),
  };
}

export default function UsersPage() {
  return (
    <RequireAuth>
      <RequireAdmin>
        <Header />
        <UsersManager />
      </RequireAdmin>
    </RequireAuth>
  );
}
