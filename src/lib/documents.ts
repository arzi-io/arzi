import { AUTHORITIES, EVIDENCE, PROBLEMS, RELIEFS, TOLD_SAYS } from "./domain";
import { rupees, showDate } from "./dates";
import type { Authority, Case, Evidence, EvidenceKind, Filing, OutcomeEvent } from "./types";

const BLANK = "____________________";

export const ALLEGATION_NOTE =
  "Everything below is the complainant's allegation. No authority has examined or confirmed it.";

const join = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(", ");
const place = (c: Case) => join(c.biz_address, c.biz_city, c.biz_state) + (c.biz_pincode ? ` ${c.biz_pincode}` : "");
const line = (label: string, v: string | null | undefined) => (v ? `${label}: ${v}` : null);

function countEvidence(files: Evidence[]): string[] {
  const kinds: EvidenceKind[] = ["food", "bill", "outlet", "other"];
  return kinds.flatMap((k) => {
    const n = files.filter((f) => f.kind === k).length;
    return n ? [`${EVIDENCE[k].label} (${n} ${n === 1 ? "file" : "files"})`] : [];
  });
}

function section(title: string, lines: (string | null)[]): string {
  const body = lines.filter((l) => l !== null);
  return body.length ? `${title}\n${body.join("\n")}` : "";
}

export function complaintText(authority: Authority, c: Case, files: Evidence[]): string {
  const nch = authority === "nch";
  const evidence = countEvidence(files);
  const told = c.told_business ? TOLD_SAYS[c.told_business] : null;
  return [
    `To: ${AUTHORITIES[authority].name}`,
    `Subject: ${nch ? "Consumer grievance" : "Food safety complaint"} about ${c.product_name ?? "food"} from ${c.biz_name}, ${c.biz_city}`,
    ALLEGATION_NOTE,
    section("BUSINESS", [
      line("Name", c.biz_name),
      line("Address", place(c)),
      line("FSSAI licence or registration number", c.fssai_no),
      line("Ordered through", c.bought_via === "delivery" ? c.platform : null),
    ]),
    section("PURCHASE", [
      line("Date", c.incident_on && showDate(c.incident_on)),
      line("Item", c.product_name),
      line("Batch or lot number", c.batch_no),
      line("Bill or order number", c.bill_no),
      line("Amount paid", c.amount_paise === null ? null : rupees(c.amount_paise)),
    ]),
    section("THE COMPLAINANT ALLEGES THAT", [
      ...c.problems.map((p) => `- ${PROBLEMS[p].says}`),
      told && `- ${told}${c.told_note ? ` (${c.told_note})` : ""}`,
    ]),
    section("THE COMPLAINANT'S ALLEGATION IN THEIR OWN WORDS", [`"${c.narrative ?? ""}"`]),
    section("THE COMPLAINANT ASKS FOR", [
      ...(nch
        ? c.relief.map((r) => `- ${RELIEFS[r].says}`)
        : ["- the authority to look into this complaint", "- a reply saying what was done"]),
    ]),
    section("ATTACHED", evidence.map((e) => `- ${e}`)),
    section("COMPLAINANT", [
      line("Name", c.name),
      line("Phone", c.phone),
      line("Email", c.email),
      line("Address", c.address),
    ]),
  ]
    .filter(Boolean)
    .join("\n\n");
}

export type Affidavit = {
  court: string;
  number: string;
  complainant: string;
  opposite: string;
  title: string;
  opening: string;
  paras: { text: string; items?: string[] }[];
  verification: string;
  attestation: string;
};

const RELATION = { son: "son of", daughter: "daughter of", wife: "wife of", child: "child of" } as const;

export function affidavit(c: Case, files: Evidence[], filings: Filing[], events: OutcomeEvent[]): Affidavit {
  const annexures = countEvidence(files);
  const told = c.told_business ? TOLD_SAYS[c.told_business] : null;
  const paras: Affidavit["paras"] = [
    { text: "I am the complainant in this matter. I make this affidavit from my own knowledge." },
    {
      text:
        `On ${c.incident_on ? showDate(c.incident_on) : BLANK} I bought ${c.product_name ?? "food"} from ${c.biz_name ?? BLANK}` +
        `${c.bought_via === "delivery" && c.platform ? ` through ${c.platform}` : ""}` +
        `${c.amount_paise === null ? "" : ` and paid ${rupees(c.amount_paise)}`}` +
        `${c.bill_no ? ` (bill or order number ${c.bill_no})` : ""}.`,
    },
    { text: "I allege that:", items: c.problems.map((p) => PROBLEMS[p].says) },
    { text: `In my own words, my allegation is: "${c.narrative ?? BLANK}"` },
  ];
  if (told) paras.push({ text: `I allege that ${told}.${c.told_note ? ` ${c.told_note}` : ""}` });
  for (const f of filings) {
    const a = AUTHORITIES[f.authority];
    paras.push({
      text: `On ${showDate(f.filed_on)} I submitted a complaint to the ${a.name}, number ${f.docket}. ${sinceThen(f, events)}`,
    });
  }
  if (annexures.length)
    paras.push({
      text: "The following documents are attached. They are true copies of what I hold:",
      items: annexures.map((a, i) => `Annexure ${i + 1}: ${a}`),
    });
  paras.push({ text: "The statements against the opposite party in this affidavit are my allegations." });

  return {
    court: `BEFORE THE DISTRICT CONSUMER DISPUTES REDRESSAL COMMISSION AT ${c.commission_place?.toUpperCase() ?? BLANK}`,
    number: "Consumer Complaint No. __________ of 20____",
    complainant: join(c.name ?? BLANK, c.address),
    opposite: join(c.biz_name ?? BLANK, place(c)),
    title: "AFFIDAVIT OF THE COMPLAINANT",
    opening:
      `I, ${c.name ?? BLANK}, ${c.relation ? RELATION[c.relation] : "son / daughter / wife of"} ${c.parent_name ?? BLANK}, ` +
      `aged about ${c.age ?? "____"} years, residing at ${c.address ?? BLANK}, solemnly affirm and state as follows:`,
    paras,
    verification:
      `Verified at ${BLANK} on this ______ day of ______________ 20____. The contents of paragraphs 1 to ${paras.length} above ` +
      "are true to my knowledge and belief. No part of this affidavit is false and nothing material has been hidden.",
    attestation: "Solemnly affirmed and signed before me",
  };
}

function sinceThen(f: Filing, events: OutcomeEvent[]): string {
  const mine = events.filter((e) => e.filing_id === f.id).sort((a, b) => a.happened_on.localeCompare(b.happened_on));
  const result = mine.findLast((e) => e.kind === "result");
  const reply = mine.find((e) => e.kind === "reply");
  const silent = mine.findLast((e) => e.kind === "no_reply");
  if (result) {
    const on = showDate(result.happened_on);
    if (result.fixed === "yes") return `The matter was resolved on ${on}.`;
    if (result.fixed === "partly") return `The matter was partly resolved on ${on}.`;
    if (result.fixed === "no") return `It was closed on ${on} without a resolution.`;
  }
  if (reply) return `I received a reply on ${showDate(reply.happened_on)}. The matter has not been resolved.`;
  if (silent) return `I had received no reply as of ${showDate(silent.happened_on)}.`;
  return "";
}
