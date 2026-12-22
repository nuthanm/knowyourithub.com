import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { CompanyDetail } from "@/features/company/company-detail";
import { CompanyPipelineDetail } from "@/features/company/company-pipeline-detail";
import { CATEGORY_LABELS, getCompanyEntryBySlug } from "@/lib/companies";
import { getCatalogCompanyBySlug, getCatalogSummariesSafe } from "@/lib/catalog-db";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

/** First sentence or so of a description, short enough for a search result. */
function summarize(text = "", limit = 160) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= limit) return flat;
  return `${flat.slice(0, limit - 1).replace(/\s+\S*$/, "").replace(/[,;:]$/, "")}…`;
}

export async function generateMetadata({ params }: Props) {
  try {
    const { slug } = await params;
    const company = await getCatalogCompanyBySlug(slug);
    const entry = getCompanyEntryBySlug(slug);
    if (!entry && !company) return { title: "Company not found" };
    return {
      title: company
        ? `${company.name}: ${CATEGORY_LABELS[company.category] || "company"} profile`
        : entry?.name,
      description: summarize(company?.description) || company?.tagline || entry?.note || `${company?.name ?? entry?.name} on Know Your IT Hub`,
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
