import { AppShell, getSearchEntries } from "@/components/AppShell";
import { HomePage } from "@/features/home/home-page";
import { getCatalogMetadataSafe, getCatalogSummariesSafe } from "@/lib/catalog-db";
import { pageMetadata } from "@/lib/page-meta";
import { getQueueSubmissionCounts } from "@/lib/submissions";

export const metadata = pageMetadata("home");

export const dynamic = "force-dynamic";

export default async function Home() {
  const [{ companies, unavailable }, searchEntries, metadata, queueCounts] = await Promise.all([
    getCatalogSummariesSafe(),
    getSearchEntries(),
    getCatalogMetadataSafe(),
    getQueueSubmissionCounts(),
  ]);

  return (
    <AppShell active="home" wide>
      <HomePage
        companies={companies}
        catalogUnavailable={unavailable}
        searchEntries={searchEntries}
        metadata={metadata}
        queueCounts={queueCounts}
      />
    </AppShell>
  );
}
