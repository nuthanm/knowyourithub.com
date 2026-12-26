import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { CompanyDetail } from "@/features/company/company-detail";
import { CompanyPipelineDetail } from "@/features/company/company-pipeline-detail";
import { CATEGORY_LABELS, getCompanyEntryBySlug, isNonIt } from "@/lib/companies";
import { getCatalogCompanyBySlug, getCatalogSummariesSafe } from "@/lib/catalog-db";
import { companySocialMetadata, notFoundMetadata, pageImage, socialMetadata } from "@/lib/page-meta";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  try {
    const { slug } = await params;
    const company = await getCatalogCompanyBySlug(slug);
    const entry = getCompanyEntryBySlug(slug);
    if (!entry && !company) return notFoundMetadata("Company not found");
    const name = company?.name ?? entry!.name;
    const description =
      company?.description || company?.tagline || entry?.note || `${name} on Know Your IT Hub`;
    return {
      title: company
        ? `${name}: ${isNonIt(company) ? "Non-IT company" : CATEGORY_LABELS[company.category] || "company"} profile`
        : name,
      description,
      ...(company
        ? companySocialMetadata(company)
        : socialMetadata({
            title: name,
            description,
            path: `/companies/${slug}`,
            ...pageImage("coming-soon"),
          })),
    };
  } catch {
    return { title: "We are working on this" };
  }
}

export default async function CompanyPage({ params }: Props) {
  const { slug } = await params;
  const company = await getCatalogCompanyBySlug(slug);
  const entry = getCompanyEntryBySlug(slug);
  if (!entry && !company) notFound();
  const { companies } = await getCatalogSummariesSafe();

  return (
    <AppShell active="companies" wide>
      {company ? <CompanyDetail company={company} catalog={companies} /> : <CompanyPipelineDetail entry={entry!} />}
    </AppShell>
  );
}
