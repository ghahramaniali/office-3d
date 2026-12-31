import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFloorBySlug } from "@/features/floors/floors";
import { localizeFloor } from "@/features/floors/localize";
import { Header } from "@/components/layout/Header";
import { FloorViewer } from "@/components/viewer/FloorViewer";
import { ViewerModeProvider } from "@/components/viewer/ViewerModeContext";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { RequireFloorAccess } from "@/components/auth/RequireFloorAccess";
import { isLocale } from "@/i18n/config";
import { formatMessage } from "@/i18n/format";
import { getDictionary } from "@/i18n/get-dictionary";

interface FloorPageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: FloorPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};

  const dictionary = await getDictionary(lang);
  const floor = getFloorBySlug(slug);
  if (!floor) return { title: dictionary.meta.floorNotFound };

  const copy = localizeFloor(floor, dictionary);
  return {
    title: formatMessage(dictionary.meta.floor, {
      title: copy.title,
      name: dictionary.company.name,
    }),
    description: copy.viewerLabel,
  };
}

export default async function FloorPage({ params }: FloorPageProps) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();

  const floor = getFloorBySlug(slug);
  if (!floor) notFound();

  return (
    <RequireAuth>
      <RequireFloorAccess floorSlug={floor.slug}>
        <ViewerModeProvider>
          <Header />
          <FloorViewer floor={floor} />
        </ViewerModeProvider>
      </RequireFloorAccess>
    </RequireAuth>
  );
}
