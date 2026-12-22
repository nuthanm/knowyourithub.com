import type { CompanyProfile, CompanySummary } from "./companies";

type Labelled = "product" | "service" | "hybrid";

export type DomainMix = { domain: string; total: number } & Record<Labelled, number>;

/** Fewer companies than this say nothing useful about an industry. */
const MIN_DOMAIN_SIZE = 4;
const RELATED_LIMIT = 6;

const key = (value: string) => value.trim().toLowerCase();

/** How companies sharing this one's industries are labelled in the directory, itself included. */
export function getDomainMix(company: CompanyProfile, catalog: CompanySummary[]): DomainMix[] {
  return company.domains
    .map((domain) => {
      const peers = catalog.filter((peer) => peer.domains.some((d) => key(d) === key(domain)));
      const count = (type: Labelled) => peers.filter((peer) => peer.category === type).length;
      return {
        domain,
        total: peers.length,
        product: count("product"),
        service: count("service"),
        hybrid: count("hybrid"),
      };
    })
    .filter((mix) => mix.total >= MIN_DOMAIN_SIZE)
    .slice(0, 3);
}

/** Companies sharing the most industries; same type and same HQ city break ties. */
export function getRelatedCompanies(company: CompanyProfile, catalog: CompanySummary[]) {
  const domains = new Set(company.domains.map(key));
  const city = key(company.hq.split(",")[0] ?? "");

  return catalog
    .filter((peer) => peer.slug !== company.slug)
    .map((peer) => {
      const shared = peer.domains.filter((domain) => domains.has(key(domain))).length;
      const sameType = peer.category === company.category ? 1 : 0;
      const sameCity = city && key(peer.hq.split(",")[0] ?? "") === city ? 1 : 0;
      return { peer, shared, score: shared * 4 + sameType * 2 + sameCity };
    })
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.score - a.score || a.peer.name.localeCompare(b.peer.name))
    .slice(0, RELATED_LIMIT)
    .map(({ peer }) => peer);
}
