import Link from "next/link";
import { formatGuideDate, getReadingMinutes, GUIDES, type Guide } from "./guides";

export function GuideList({ guides = GUIDES }: { guides?: Guide[] }) {
  return (
    <ul className="guide-list">
      {guides.map((guide) => (
        <li key={guide.slug}>
          <Link href={`/guides/${guide.slug}`} className="guide-card">
            <strong>{guide.title}</strong>
            <span>{guide.description}</span>
            <small>{getReadingMinutes(guide)} min read</small>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function GuideArticle({ guide }: { guide: Guide }) {
  const index = GUIDES.indexOf(guide);
  const next = [1, 2].map((step) => GUIDES[(index + step) % GUIDES.length]);

  return (
    <article className="guide-page">
      <p className="eyebrow">
        <Link href="/guides">Guides</Link>
      </p>
      <h1 className="page-title">{guide.title}</h1>
      <p className="guide-meta">
        Updated <time dateTime={guide.updated}>{formatGuideDate(guide.updated)}</time> ·{" "}
        {getReadingMinutes(guide)} min read
      </p>
      <p className="guide-intro">{guide.intro}</p>

      {guide.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {section.list && (
            <ul>
              {section.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {section.after && <p>{section.after}</p>}
        </section>
      ))}

      <aside className="guide-next" aria-labelledby="guide-next-title">
        <h2 id="guide-next-title">Read next</h2>
        <GuideList guides={next} />
        <p>
          Or <Link href="/companies">look up a company</Link> in the directory.
        </p>
      </aside>
    </article>
  );
}
