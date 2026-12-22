import Link from "next/link";
import { CATEGORY_LABELS, type CompanyProfile, type CompanySummary } from "@/lib/companies";
import { getDomainMix, getRelatedCompanies } from "@/lib/company-insights";

const LABEL_NOTES = {
  product: {
    meaning: "mainly sells things it makes or runs itself",
    ask: "Would I work on what the company sells, or on its internal systems?",
  },
  service: {
    meaning: "mainly sells work or services done for its customers",
    ask: "Has my project or team been decided, or will I be allocated after joining?",
  },
  hybrid: {
    meaning: "earns from both its own products and services for customers",
    ask: "Is this role on the product side or the services side?",
  },
} as const;

/** Context the company's own site does not give: its label explained and compared with its peers here. */
export function CompanyInsights({
  company,
  catalog,
}: {
  company: CompanyProfile;
  catalog: CompanySummary[];
}) {
  const mix = getDomainMix(company, catalog);
  const related = getRelatedCompanies(company, catalog);
  const label = company.category === "unknown" ? null : LABEL_NOTES[company.category];

  return (
    <>
      {label && (
        <section id="label" className="profile-card">
          <h2 className="profile-card-title">What the label means here</h2>
          <div className="profile-card-body">
            <p className="profile-text">
              We label {company.name} <strong>{CATEGORY_LABELS[company.category].toLowerCase()}</strong>{" "}
              because it {label.meaning}. The label describes the business, not every team in it.{" "}
              <Link href="/guides/how-we-label-companies">How we decide labels</Link>
            </p>
            {mix.length > 0 && (
              <div className="profile-mix">
                <table>
                  <caption>Companies in the same industries in this directory</caption>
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
            )}
            <p className="profile-text">
              <strong>Worth asking in an interview:</strong> {label.ask}{" "}
              <Link href="/guides/interview-questions-to-ask-employer">More questions to ask</Link>
            </p>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section id="related" className="profile-card">
          <h2 className="profile-card-title">Similar companies</h2>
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
