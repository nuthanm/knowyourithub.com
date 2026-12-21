import { AppShell } from "@/components/AppShell";
import { NotFoundContent } from "@/components/NotFoundContent";
import { getSearchEntries } from "@/components/AppShell";
import { getCatalogSummariesSafe } from "@/lib/catalog-db";

export const metadata = {
  title: "Page not found",
};

export default async function NotFound() {
  const [searchEntries, { unavailable }] = await Promise.all([
    getSearchEntries(),
    getCatalogSummariesSafe(),
  ]);

  return (
    <AppShell>
      <NotFoundContent searchEntries={unavailable ? undefined : searchEntries} />
    </AppShell>
  );
}
