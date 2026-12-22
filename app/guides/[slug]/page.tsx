import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { GuideArticle } from "@/features/guides/guide-pages";
import { getGuide, GUIDES } from "@/features/guides/guides";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  return { title: guide.title, description: guide.description };
}

export default async function GuidePage({ params }: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  return (
    <AppShell active="guides">
      <GuideArticle guide={guide} />
    </AppShell>
  );
}
