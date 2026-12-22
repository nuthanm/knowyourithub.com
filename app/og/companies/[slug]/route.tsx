import { getCatalogCompanyBySlug } from "@/lib/catalog-db";
import type { CompanyProfile } from "@/lib/companies";
import { getCompanyCard } from "@/lib/page-meta";
import { renderCompanyImage, renderPageImage } from "@/lib/preview-image";

/**
 * Preview image for one company: /og/companies/chevron.png?v=...
 * `v` changes with the card's content, so the CDN can keep each image for a week. The profile
 * comes from the same cache as the page, which has just read it to write the image address.
 */
export const dynamic = "force-dynamic";

const KEEP = "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug.replace(/\.png$/, "");
  const notFound = () =>
    new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) return notFound();

  let company: CompanyProfile | undefined;
  try {
    company = await getCatalogCompanyBySlug(slug);
  } catch (error) {
    // Database unreachable: still show our logo, but don't let anyone keep this version.
    console.error(`[og] Could not read ${slug}; using the directory image.`, error);
    return renderPageImage("companies", "no-store");
  }
  return company ? renderCompanyImage(getCompanyCard(company), KEEP) : notFound();
}
