import Link from "next/link";
import { CATEGORY_LABELS, type CompanyProfile, type CompanySummary } from "@/lib/companies";
import { getDomainMix, getRelatedCompanies } from "@/lib/company-insights";

/** Counts and links worked out only from verified profiles in the directory. */
export function CompanyInsights({
  company,
  catalog,
}: {
  company: CompanyProfile;
  catalog: CompanySummary[];
}) {
  const mix = getDomainMix(company, catalog);
  const related = getRelatedCompanies(company, catalog);

  return (
    <>
      {mix.length > 0 && (
        <section id="industries" className="profile-card">
          <h2 className="profile-card-title">Same industries in this directory</h2>
          <div className="profile-mix">
            <table>
              <caption>Number of verified companies by type</caption>
              <thead>
                <tr>
                  <th scope="col">Industry</th>
                  <th scope="col">Product</th>
                  <th scope="col">Service</th>
                  <th scope="col">Hybrid</th>
                </tr>
              </thead>
              <tbody>
                {mix.map((row) => (
                  <tr key={row.domain}>
                    <th scope="row">{row.domain}</th>
                    <td>{row.product}</td>
                    <td>{row.service}</td>
                    <td>{row.hybrid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section id="related" className="profile-card">
          <h2 className="profile-card-title">Companies in the same industries</h2>
          <ul className="profile-related">
            {related.map((peer) => (
              <li key={peer.slug}>
                <Link href={`/companies/${peer.slug}`}>{peer.name}</Link>
                <span>
                  {[CATEGORY_LABELS[peer.category], peer.hq.split(",")[0]?.trim()].filter(Boolean).join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
