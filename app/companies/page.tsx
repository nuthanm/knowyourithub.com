import { AppShell } from "@/components/AppShell";
import { CompanyDirectory } from "@/features/companies/company-directory";
import { getCatalogSummariesSafe } from "@/lib/catalog-db";

export const metadata = {
  title: "Companies — Know Your IT Hub",
  description:
    "Browse verified product-based and service-based companies. Filter by location, type, and industry.",
};

export const dynamic = "force-dynamic";

export default async function CompaniesPage() {
  const { companies } = await getCatalogSummariesSafe();

  return (
    <AppShell active="companies" wide>
      <div className="companies-page-header">
        <h1 className="page-title">Companies</h1>
        <p className="page-lead">
          Every company here has been checked against its own official pages. Narrow the list by
          city, company type or industry.
        </p>
      </div>
      <CompanyDirectory companies={companies} />
    </AppShell>
  );
}
