import { AppShell } from "@/components/AppShell";
import { AboutPageContent } from "@/features/about/about-page";
import { getCatalogSummariesSafe } from "@/lib/catalog-db";
import { pageMetadata } from "@/lib/page-meta";

export const metadata = pageMetadata("about");

export default async function AboutPage() {
  const { companies } = await getCatalogSummariesSafe();
  return (
    <AppShell active="about">
      <AboutPageContent companyCount={companies.length} />
    </AppShell>
  );
}
