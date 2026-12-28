import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/ui";
import { showDate } from "@/lib/dates";
import { GUIDES } from "@/lib/guides";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map(({ slug }) => ({ slug }));

const find = async (p: Props) => {
  const { slug } = await p.params;
  return GUIDES.find((g) => g.slug === slug) ?? notFound();
};

export async function generateMetadata(p: Props): Promise<Metadata> {
  const g = await find(p);
  return { title: g.title, description: g.description, openGraph: { type: "article", title: g.title, description: g.description, modifiedTime: g.updated, siteName: "Arzi", locale: "en_IN", images: [{ url: "/og.png", width: 1200, height: 630 }] } };
}

export default async function GuidePage(p: Props) {
  const g = await find(p);
  const url = `${SITE}/guides/${g.slug}`;
  const org = { "@type": "Organization", name: "Arzi", url: `${SITE}/` };
  return (
    <article className="guide">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Article", headline: g.title, description: g.description, dateModified: g.updated, inLanguage: "en-IN", mainEntityOfPage: url, image: `${SITE}/og.png`, author: org, publisher: org },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Arzi", item: `${SITE}/` },
                { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE}/guides` },
                { "@type": "ListItem", position: 3, name: g.title },
              ],
            },
          ],
        }}
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Arzi</Link> <span aria-hidden="true">/</span> <Link href="/guides">Guides</Link>
      </nav>
      <h1>{g.title}</h1>
      <p className="hint">
        Facts checked on <time dateTime={g.updated}>{showDate(g.updated)}</time>
      </p>
      <div className="short">{g.short}</div>
      {g.body}
      <section className="slip">
        <h2>Write yours in minutes</h2>
        <p>Add your photos, say what happened, and Arzi sets it out for the right office. Free, no account.</p>
        <p>
          <Link href="/start" className="btn">Start a complaint</Link>
        </p>
      </section>
      <h2>Read next</h2>
      <ul className="list">
        {GUIDES.filter((o) => o !== g).slice(0, 3).map((o) => (
          <li key={o.slug}>
            <Link href={`/guides/${o.slug}`} prefetch={false}>
              <strong>{o.title}</strong>
              <span>{o.teaser}</span>
            </Link>
          </li>
        ))}
      </ul>
      {g.sources.length > 0 && (
        <section className="sources">
          <h2>Sources</h2>
          <ul>
            {g.sources.map(([name, href]) => (
              <li key={href}>
                <a href={href}>{name}</a>
              </li>
            ))}
          </ul>
          <p>General information, not legal advice. Offices change their pages, so check the source before you rely on it.</p>
        </section>
      )}
    </article>
  );
}
