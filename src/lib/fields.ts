import { BOUGHT_VIA, PROBLEMS, RELIEFS, STATES, TOLD } from "./domain";
import { isDate, todayIST } from "./dates";
import type { Case } from "./types";

export const STEPS = ["photos", "what", "where", "you"] as const;
export type Step = (typeof STEPS)[number] | "affidavit";
export type FieldValue = string | number | string[] | null;

const text = (max: number) => (v: string) => v.replace(/\r\n?/g, "\n").trim().slice(0, max) || null;
const digits = (max: number) => (v: string) => v.replace(/[\s-]/g, "").slice(0, max) || null;
const oneOf = (allowed: object) => (v: string) => (Object.hasOwn(allowed, v) ? v : null);
const date = (v: string) => (isDate(v) ? v : null);

export function parseRupees(v: string): number | null {
  const s = v.replace(/[,\s₹]/g, "");
  return /^\d{1,7}(\.\d{1,2})?$/.test(s) ? Math.round(Number(s) * 100) : null;
}

/** Which columns each step may write. Column names come only from here, never from the request. */
const SINGLE: Record<Exclude<Step, "photos">, Record<string, (v: string) => FieldValue>> = {
  what: {
    incident_on: date,
    product_name: text(200),
    batch_no: text(80),
    narrative: text(4000),
    told_business: oneOf(TOLD),
    told_note: text(1000),
  },
  where: {
    bought_via: oneOf(BOUGHT_VIA),
    biz_name: text(200),
    platform: text(80),
    biz_address: text(400),
    biz_city: text(80),
    biz_state: (v) => (STATES.includes(v) ? v : null),
    biz_pincode: digits(6),
    fssai_no: digits(20),
    bill_no: text(80),
    amount_paise: parseRupees,
  },
  you: { name: text(120), phone: digits(15), email: text(200), address: text(400) },
  affidavit: {
    parent_name: text(120),
    relation: oneOf({ son: 1, daughter: 1, wife: 1, child: 1 }),
    age: (v) => (/^\d{1,3}$/.test(v) ? Number(v) : null),
    commission_place: text(120),
    address: text(400),
  },
};
const MULTI: Partial<Record<Step, [string, object]>> = { what: ["problems", PROBLEMS], you: ["relief", RELIEFS] };

export function readStep(step: Exclude<Step, "photos">, form: FormData): Record<string, FieldValue> {
  const out: Record<string, FieldValue> = {};
  for (const [name, parse] of Object.entries(SINGLE[step])) out[name] = parse(String(form.get(name) ?? ""));
  const multi = MULTI[step];
  if (multi) out[multi[0]] = [...new Set(form.getAll(multi[0]).map(String))].filter((v) => Object.hasOwn(multi[1], v));
  return out;
}

/** What still needs attention in a step. Anything typed is already saved, so nothing is lost. */
export function problemsIn(step: Step, c: Case, today = todayIST()): Record<string, string> {
  const e: Record<string, string> = {};
  if (step === "what") {
    if (!c.incident_on) e.incident_on = "Choose the date it happened.";
    else if (c.incident_on > today) e.incident_on = "This date is in the future.";
    if (!c.problems.length) e.problems = "Choose at least one.";
    if (!c.narrative || c.narrative.length < 20) e.narrative = "Write a sentence or two about what happened.";
  }
  if (step === "where") {
    if (!c.bought_via) e.bought_via = "Choose where you bought it.";
    if (!c.biz_name) e.biz_name = "Enter the name on the bill, board or packet.";
    if (!c.biz_city) e.biz_city = "Enter the city or district.";
    if (!c.biz_state) e.biz_state = "Choose the state.";
    if (c.biz_pincode && !/^[1-9]\d{5}$/.test(c.biz_pincode)) e.biz_pincode = "A PIN code has 6 digits.";
    if (c.fssai_no && !/^\d{14}$/.test(c.fssai_no)) e.fssai_no = "An FSSAI number has 14 digits. Leave it blank if unsure.";
  }
  if (step === "you") {
    if (!c.name) e.name = "Enter your name.";
    if (!c.phone || !/^(\+?91|0)?[6-9]\d{9}$/.test(c.phone)) e.phone = "Enter a 10 digit mobile number.";
    if (c.email && !/^\S+@\S+\.\S+$/.test(c.email)) e.email = "Check this email address.";
    if (!c.relief.length) e.relief = "Choose at least one.";
  }
  if (step === "affidavit") {
    if (!c.parent_name) e.parent_name = "Enter a name.";
    if (!c.relation) e.relation = "Choose one.";
    if (!c.age || c.age < 18 || c.age > 120) e.age = "Enter your age. The person signing must be an adult.";
    if (!c.address) e.address = "Enter your full address.";
  }
  return e;
}

export function firstUnfinished(c: Case): Step | null {
  return STEPS.find((s) => Object.keys(problemsIn(s, c)).length > 0) ?? null;
}
