import { LoginForm } from "@/components/auth/LoginForm";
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
    title: formatMessage(dictionary.meta.login, {
      name: dictionary.company.name,
    }),
  };
}

export default function LoginPage() {
  return <LoginForm />;
}
