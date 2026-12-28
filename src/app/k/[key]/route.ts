import { caseIdForKey, rememberKey } from "@/lib/access";

/** The private link. Swaps the key for a cookie so the key does not stay in the address bar. */
export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const id = await caseIdForKey(key);
  if (id) await rememberKey(key);
  return new Response(null, {
    status: 303,
    headers: { location: id ? `/case/${id}` : "/my?bad=1", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}
