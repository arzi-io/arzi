import { addDays, addYears, daysBetween, showDate } from "./dates";
import type { Case, Filing, OutcomeEvent } from "./types";

/** Days after filing when we ask "did they reply?". After the last one, every 30 days. */
const CHECKS = { nch: [7, 15, 30], fssai: [15, 30] } as const;

/** NCH: "may take up to a maximum of 30 days" (consumerhelpline.gov.in/public/about).
 *  FSSAI: no published limit found, so none is claimed. */
export const NCH_DAYS = 30;

export type Tracking = {
  filing: Filing;
  day: number;
  status: "waiting" | "replied" | "closed";
  firstReply: OutcomeEvent | null;
  result: OutcomeEvent | null;
  daysToReply: number | null;
  nextCheck: string | null;
  checkDue: boolean;
  overLimit: boolean;
};

export function track(filing: Filing, all: OutcomeEvent[], today: string): Tracking {
  const events = all
    .filter((e) => e.filing_id === filing.id)
    .sort((a, b) => a.happened_on.localeCompare(b.happened_on) || Number(a.id) - Number(b.id));
  const result = events.findLast((e) => e.kind === "result") ?? null;
  const firstReply = events.find((e) => e.kind === "reply" || e.fixed === "yes" || e.fixed === "partly") ?? null;
  const last = events.at(-1)?.happened_on ?? filing.filed_on;

  let nextCheck: string | null = null;
  if (!result) {
    const offsets: number[] = [...CHECKS[filing.authority]];
    while (addDays(filing.filed_on, offsets.at(-1)!) <= last) offsets.push(offsets.at(-1)! + 30);
    nextCheck = addDays(filing.filed_on, offsets.find((o) => addDays(filing.filed_on, o) > last)!);
  }
  return {
    filing,
    day: daysBetween(filing.filed_on, result?.happened_on ?? today),
    status: result ? "closed" : firstReply ? "replied" : "waiting",
    firstReply,
    result,
    daysToReply: firstReply && daysBetween(filing.filed_on, firstReply.happened_on),
    nextCheck,
    checkDue: nextCheck !== null && nextCheck <= today,
    overLimit: !result && filing.authority === "nch" && daysBetween(filing.filed_on, today) > NCH_DAYS,
  };
}

/** Whether the "if it is still not fixed" information is relevant yet. */
export function unresolved(ts: Tracking[]): boolean {
  if (ts.some((t) => t.result?.fixed === "yes")) return false;
  return ts.some((t) => t.overLimit || t.result?.fixed === "no" || t.result?.fixed === "partly");
}

export function twoYearNote(c: Case): string | null {
  if (!c.incident_on) return null;
  return (
    "Section 69 of the Consumer Protection Act, 2019 speaks of complaints filed within two years of the date the cause of action arose. " +
    `Two years from the date you gave is ${showDate(addYears(c.incident_on, 2))}. Which date counts is for the commission to decide.`
  );
}
