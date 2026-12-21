import { AppShell } from "@/components/AppShell";
import { CatalogPaused } from "@/components/CatalogPaused";
import { CompanyDirectory } from "@/features/companies/company-directory";
import { getCatalogSummariesSafe } from "@/lib/catalog-db";
import type { CompanyCategory } from "@/lib/companies";

export const metadata = {
  title: "Companies — Know Your IT Hub",
  description:
    "Browse verified product-based and service-based companies. Filter by location, type, and industry.",
};

export const dynamic = "force-dynamic";

const TYPES = new Set<CompanyCategory>(["product", "service", "hybrid"]);

type Props = { searchParams: Promise<{ type?: string }> };

export default async function CompaniesPage({ searchParams }: Props) {
  const [{ companies, unavailable }, { type }] = await Promise.all([
    getCatalogSummariesSafe(),
    searchParams,
  ]);
  const initialCategory = type && TYPES.has(type as CompanyCategory) ? (type as CompanyCategory) : "all";

  return (
    <AppShell active="companies" wide>
      {unavailable ? (
        <CatalogPaused variant="page" retryHref="/companies" />
      ) : (
        <>
          <div className="companies-page-header">
            <h1 className="page-title">Companies</h1>
            <p className="page-lead">
              Every company here has been checked against its own official pages. Narrow the list by
              city, company type or industry.
            </p>
          </div>
          <CompanyDirectory companies={companies} initialCategory={initialCategory} />
        </>
      )}
    </AppShell>
  );
}
