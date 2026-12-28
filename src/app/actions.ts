"use server";
import { createHmac, randomInt } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eventsOf, evidenceOf, filingsOf, forgetKey, hashKey, newKey, rememberKey, requireCase } from "@/lib/access";
import { isDate, todayIST } from "@/lib/dates";
import { query } from "@/lib/db";
import { complaintText } from "@/lib/documents";
import { BOUGHT_VIA, CONSENT_VERSION, FIXED, PROBLEMS, RELIEFS, REMEDIES } from "@/lib/domain";
import { firstUnfinished, parseRupees, problemsIn, readStep, STEPS, type Step } from "@/lib/fields";
import { isOpen } from "@/lib/open";
import { deleteFiles } from "@/lib/storage";
import type { Authority, Case } from "@/lib/types";

const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);

/** Generous, because many phones in India share one address behind their mobile network. */
async function tooMany(action: string, limit: number): Promise<boolean> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const key = createHmac("sha256", process.env.CRON_SECRET || "dev").update(`${action}:${ip}`).digest("hex");
  const [{ n }] = await query<{ n: number }>(
    `insert into rate_limits (key, hour) values ($1, date_trunc('hour', now()))
     on conflict (key, hour) do update set n = rate_limits.n + 1 returning n`,
    [key],
  );
  return n > limit;
}

export async function startCase(form: FormData): Promise<void> {
  if (!isOpen) redirect("/start");
  if (form.get("consent") !== "yes") redirect("/start?e=consent");
  if (await tooMany("start", 60)) redirect("/start?e=busy");
  const key = newKey();
  const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const ref = "ARZ-" + Array.from({ length: 8 }, () => alphabet[randomInt(alphabet.length)]).join("");
  // Choices already made on the home page. Unknown values are dropped.
  const picked = (name: string, allowed: object) =>
    [...new Set(String(form.get(name) ?? "").split(","))].filter((v) => Object.hasOwn(allowed, v));
  const [{ id }] = await query<{ id: string }>(
    `insert into cases (ref, key_hash, consent_at, consent_version, problems, bought_via, relief)
     values ($1, $2, now(), $3, $4, $5, $6) returning id`,
    [ref, hashKey(key), CONSENT_VERSION, picked("p", PROBLEMS), picked("v", BOUGHT_VIA)[0] ?? null, picked("r", RELIEFS)],
  );
  await rememberKey(key);
  redirect(`/case/${id}/photos`);
}

export async function saveStep(id: string, step: Exclude<Step, "photos">, form: FormData): Promise<void> {
  await requireCase(id);
  const values = readStep(step, form);
  const cols = Object.keys(values); // names come from the whitelist in lib/fields.ts
  const [c] = await query<Case>(
    `update cases set ${cols.map((k, i) => `${k} = $${i + 2}`).join(", ")}, updated_at = now() where id = $1 returning *`,
    [id, ...Object.values(values)],
  );
  if (Object.keys(problemsIn(step, c)).length) redirect(`/case/${id}/${step}?check=1`);
  if (step === "affidavit") redirect(`/case/${id}/doc/affidavit`);
  const left = firstUnfinished(c);
  if (!left) {
    await query("update cases set ready_at = coalesce(ready_at, now()) where id = $1", [id]);
    redirect(`/case/${id}`);
  }
  redirect(`/case/${id}/${STEPS[STEPS.indexOf(step) + 1] ?? left}`);
}

export async function recordFiling(id: string, authority: Authority, form: FormData): Promise<void> {
  const { c } = await requireCase(id);
  if (authority !== "nch" && authority !== "fssai") throw new Error("Unknown authority");
  if (firstUnfinished(c)) redirect(`/case/${id}`);
  const docket = str(form, "docket", 60);
  const filedOn = str(form, "filed_on");
  if (!docket || !isDate(filedOn) || filedOn > todayIST() || (c.incident_on && filedOn < c.incident_on))
    redirect(`/case/${id}/doc/${authority}?check=1#submitted`);
  await query(
    `insert into filings (case_id, authority, docket, filed_on, body_snapshot) values ($1, $2, $3, $4, $5)
     on conflict (case_id, authority) do nothing`,
    [id, authority, docket, filedOn, complaintText(authority, c, await evidenceOf(id))],
  );
  redirect(`/case/${id}`);
}

export async function recordOutcome(id: string, filingId: string, form: FormData): Promise<void> {
  await requireCase(id);
  const filing = (await filingsOf(id)).find((f) => f.id === filingId);
  if (!filing) throw new Error("Unknown filing");
  const back = (q: string) => redirect(`/case/${id}/outcome/${filing.authority}?${q}`);

  const kind = str(form, "kind");
  const today = todayIST();
  const on = kind === "no_reply" ? today : str(form, "happened_on");
  if (!["no_reply", "reply", "result"].includes(kind)) back("e=kind");
  if (!isDate(on) || on > today || on < filing.filed_on) back(`e=date&kind=${kind}`);

  const repliedBy = str(form, "replied_by");
  const fixed = str(form, "fixed");
  const remedy = str(form, "remedy");
  if (kind === "reply" && repliedBy !== "business" && repliedBy !== "authority") back("e=who&kind=reply");
  if (kind === "result" && !Object.hasOwn(FIXED, fixed)) back("e=fixed&kind=result");
  const good = kind === "result" && (fixed === "yes" || fixed === "partly");

  await query(
    `insert into outcome_events (filing_id, kind, happened_on, replied_by, fixed, remedy, amount_paise, note)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      filingId,
      kind,
      on,
      kind === "reply" ? repliedBy : null,
      kind === "result" ? fixed : null,
      good && Object.hasOwn(REMEDIES, remedy) ? remedy : null,
      good ? parseRupees(str(form, "amount")) : null,
      kind === "no_reply" ? null : str(form, "note", 1000) || null,
    ],
  );
  redirect(`/case/${id}`);
}

export async function undoOutcome(id: string, eventId: string): Promise<void> {
  await requireCase(id);
  if (!(await eventsOf(id)).some((e) => e.id === eventId)) throw new Error("Unknown entry");
  await query("update outcome_events set voided_at = now() where id = $1", [eventId]);
  redirect(`/case/${id}`);
}

export async function removeEvidence(id: string, evidenceId: string): Promise<void> {
  await requireCase(id);
  const file = (await evidenceOf(id)).find((f) => f.id === evidenceId);
  if (file) {
    await deleteFiles([file.storage_key]);
    await query("delete from evidence where id = $1", [file.id]);
  }
  redirect(`/case/${id}/photos`);
}

export async function deleteCase(id: string, form: FormData): Promise<void> {
  const { key } = await requireCase(id);
  if (form.get("sure") !== "yes") redirect(`/case/${id}#delete`);
  await deleteFiles((await evidenceOf(id)).map((f) => f.storage_key));
  await query("delete from cases where id = $1", [id]);
  await forgetKey(key);
  redirect("/my?deleted=1");
}
