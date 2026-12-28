import type { Metadata } from "next";
import Link from "next/link";
import { heldCases } from "@/lib/access";

export const metadata: Metadata = { title: "My complaints", robots: { index: false } };

export default async function My({ searchParams }: { searchParams: Promise<{ bad?: string; deleted?: string }> }) {
  const q = await searchParams;
  const cases = await heldCases();
  return (
    <>
      <h1>My complaints</h1>
      {q.bad && <p className="err" role="alert">That link does not open a complaint. It may have been deleted, or part of the link may be missing.</p>}
      {q.deleted && <p className="ok" role="status">Your complaint and its photos were deleted.</p>}
      {cases.length ? (
        <ul className="list">
          {cases.map((c) => (
            <li key={c.id}>
              <Link href={`/case/${c.id}`}>
                <strong>{c.biz_name ?? "Unfinished complaint"}</strong>
                <span>{c.ref}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>There are none on this phone. If you saved a private link from another phone, open it here.</p>
      )}
      <p>
        <Link href="/start" className="btn">Start a complaint</Link>
      </p>
    </>
  );
}
