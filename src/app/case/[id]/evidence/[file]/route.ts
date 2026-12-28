import { evidenceOf, requireCase } from "@/lib/access";
import { getFile } from "@/lib/storage";

export async function GET(req: Request, { params }: { params: Promise<{ id: string; file: string }> }) {
  const { id, file } = await params;
  const { c } = await requireCase(id);
  const files = await evidenceOf(id);
  const f = files.find((x) => x.id === file);
  if (!f) return new Response("Not found", { status: 404 });
  const n = files.filter((x) => x.kind === f.kind).indexOf(f) + 1;
  const name = `${c.ref}-${f.kind}-${n}.${f.mime === "application/pdf" ? "pdf" : "jpg"}`;
  const download = new URL(req.url).searchParams.has("download");
  return new Response(await getFile(f.storage_key), {
    headers: {
      "content-type": f.mime,
      "content-length": String(f.bytes),
      "content-disposition": `${download ? "attachment" : "inline"}; filename="${name}"`,
      "cache-control": "private, max-age=86400, immutable",
    },
  });
}
