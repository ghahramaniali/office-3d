import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToastProvider } from "@/components/ui/toast";
import { isLocale, localeDirection, locales } from "@/i18n/config";
import { formatMessage } from "@/i18n/format";
import { getDictionary } from "@/i18n/get-dictionary";
import { I18nProvider } from "@/i18n/I18nProvider";
import { AppProviders } from "../providers";
import "../globals.css";

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const dictionary = await getDictionary(lang);
  return {
    title: formatMessage(dictionary.meta.landing, {
      name: dictionary.company.name,
    }),
    description: dictionary.company.description,
    icons: {
      icon: "/images/Logo.png",
      apple: "/images/Logo.png",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);

  return (
    <html lang={lang} dir={localeDirection(lang)}>
      <body>
        <I18nProvider locale={lang} dictionary={dictionary}>
          <AppProviders>
            <ToastProvider>{children}</ToastProvider>
          </AppProviders>
        </I18nProvider>
      </body>
    </html>
  );
}
