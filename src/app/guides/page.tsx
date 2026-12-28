import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Food complaint guides for India",
  description:
    "Plain guides to food complaints in India: FSSAI, the 1915 helpline, insects in food, expired packets, delivery apps, a sample letter and the affidavit.",
};

export default function Guides() {
  return (
    <>
      <h1>Food complaint guides</h1>
      <p className="lead">Short, plain, and checked against the official pages linked at the end of each one.</p>
      <ul className="list">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link href={`/guides/${g.slug}`} prefetch={false}>
              <strong>{g.title}</strong>
              <span>{g.teaser}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p>
        <Link href="/start" className="btn">Start a complaint</Link>
      </p>
    </>
  );
}
