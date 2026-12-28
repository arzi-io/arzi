import { AlignmentType, Document, Packer, Paragraph, TextRun } from "docx";
import { eventsOf, evidenceOf, filingsOf, requireCase } from "@/lib/access";
import { affidavit } from "@/lib/documents";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { c } = await requireCase(id);
  const a = affidavit(c, await evidenceOf(id), await filingsOf(id), await eventsOf(id));

  const p = (text: string, o: { bold?: boolean; center?: boolean; right?: boolean; indent?: number; keep?: boolean; sign?: boolean } = {}) =>
    new Paragraph({
      alignment: o.center ? AlignmentType.CENTER : o.right ? AlignmentType.RIGHT : AlignmentType.LEFT,
      indent: o.indent ? { left: o.indent } : undefined,
      spacing: { before: o.sign ? 900 : 0, after: 200, line: 340 },
      keepNext: o.keep,
      children: text.split("\n").map((t, i) => new TextRun({ text: t, bold: o.bold, break: i ? 1 : undefined })),
    });

  const doc = new Document({
    creator: "Arzi",
    title: `Draft affidavit ${c.ref}`,
    styles: { default: { document: { run: { font: "Times New Roman", size: 24 } } } },
    sections: [
      {
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1700, right: 1300 } } },
        children: [
          p(a.court, { bold: true, center: true }),
          p(a.number, { center: true }),
          p(a.complainant),
          p("... Complainant", { right: true }),
          p("Versus", { center: true }),
          p(a.opposite),
          p("... Opposite Party", { right: true }),
          p(a.title, { bold: true, center: true }),
          p(a.opening),
          ...a.paras.flatMap((x, i) => [
            p(`${i + 1}. ${x.text}`, { keep: i === a.paras.length - 1 }),
            ...(x.items ?? []).map((t, j) => p(`(${String.fromCharCode(97 + j)}) ${t}`, { indent: 560 })),
          ]),
          p("Signature of deponent", { right: true, keep: true, sign: true }),
          p("VERIFICATION", { bold: true, center: true, keep: true }),
          p(a.verification, { keep: true }),
          p("Signature of deponent", { right: true, keep: true, sign: true }),
          p(`${a.attestation}\n\n\nNotary (signature, seal and date)`),
        ],
      },
    ],
  });
  return new Response(new Uint8Array(await Packer.toBuffer(doc)), {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "content-disposition": `attachment; filename="${c.ref}-draft-affidavit.docx"`,
      "cache-control": "private, no-store",
    },
  });
}
