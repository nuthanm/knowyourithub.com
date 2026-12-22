import { AppShell } from "@/components/AppShell";
import { AboutPageContent } from "@/features/about/about-page";
import { getCatalogSummariesSafe } from "@/lib/catalog-db";

export const metadata = {
  title: "About",
  description:
    "Learn who runs Know Your IT Hub, how we verify product vs service company profiles, and how to contact us.",
};

export default async function AboutPage() {
  const { companies } = await getCatalogSummariesSafe();
  return (
    <AppShell active="about">
      <AboutPageContent companyCount={companies.length} />
    </AppShell>
  );
}
