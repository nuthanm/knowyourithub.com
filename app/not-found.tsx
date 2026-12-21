import { AppShell } from "@/components/AppShell";
import { NotFoundContent } from "@/components/NotFoundContent";
import { getSearchEntries } from "@/components/AppShell";

export const metadata = {
  title: "Page not found",
};

export default async function NotFound() {
  const searchEntries = await getSearchEntries();

  return (
    <AppShell>
      <NotFoundContent searchEntries={searchEntries} />
    </AppShell>
  );
}
