import { createHash, randomUUID } from "node:crypto";
import { evidenceOf, requireCase } from "@/lib/access";
import { query } from "@/lib/db";
import { EVIDENCE, MAX_FILE_BYTES, MAX_FILES } from "@/lib/domain";
import { deleteFiles, putFile } from "@/lib/storage";

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Trust the bytes, not the declared type. */
function sniff(b: Uint8Array): { mime: string; ext: string } | null {
  const starts = (...sig: number[]) => sig.every((v, i) => b[i] === v);
  if (starts(0xff, 0xd8, 0xff)) return { mime: "image/jpeg", ext: "jpg" };
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return { mime: "application/pdf", ext: "pdf" };
  return null;
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return fail(403, "Not allowed.");
  await requireCase(id);

  const kind = new URL(req.url).searchParams.get("kind") ?? "";
  if (!Object.hasOwn(EVIDENCE, kind)) return fail(400, "Unknown kind of file.");
  if (Number(req.headers.get("content-length")) > MAX_FILE_BYTES) return fail(413, "This file is over 4 MB.");
  if ((await evidenceOf(id)).length >= MAX_FILES) return fail(409, `You can add up to ${MAX_FILES} files.`);

  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.length > MAX_FILE_BYTES) return fail(413, "This file is over 4 MB.");
  const type = sniff(bytes);
  if (!type) return fail(415, "This file is not a photo or a PDF.");

  const key = `${id}/${randomUUID()}.${type.ext}`;
  await putFile(key, bytes, type.mime);
  try {
    await query(
      "insert into evidence (case_id, kind, storage_key, mime, bytes, sha256) values ($1, $2, $3, $4, $5, $6)",
      [id, kind, key, type.mime, bytes.length, createHash("sha256").update(bytes).digest("hex")],
    );
  } catch (e) {
    await deleteFiles([key]);
    throw e;
  }
  return Response.json({ ok: true }, { status: 201 });
}
