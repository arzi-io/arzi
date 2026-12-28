import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { query } from "./db";
import { isOpen } from "./open";
import type { Case, Evidence, Filing, OutcomeEvent } from "./types";

/**
 * There are no accounts. Each case has a random key, carried by its private link (/k/<key>) and
 * remembered in an httpOnly cookie. The database holds only the key's hash. Page addresses use the
 * case id, which opens nothing without the cookie.
 */
const COOKIE = "arzi_keys";
const MAX_KEYS = 20;
const KEY = /^[A-Za-z0-9_-]{32}$/;

export const newKey = () => randomBytes(24).toString("base64url");
export const hashKey = (key: string) => createHash("sha256").update(key).digest();

export async function heldKeys(): Promise<string[]> {
  return ((await cookies()).get(COOKIE)?.value ?? "").split(".").filter((k) => KEY.test(k));
}

async function setKeys(keys: string[]): Promise<void> {
  (await cookies()).set(COOKIE, keys.slice(0, MAX_KEYS).join("."), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 400 * 86_400,
  });
}

export async function rememberKey(key: string): Promise<void> {
  await setKeys([key, ...(await heldKeys()).filter((k) => k !== key)]);
}

export async function forgetKey(key: string): Promise<void> {
  await setKeys((await heldKeys()).filter((k) => k !== key));
}

export async function caseIdForKey(key: string): Promise<string | null> {
  if (!isOpen || !KEY.test(key)) return null;
  const [row] = await query<{ id: string }>("select id from cases where key_hash = $1", [hashKey(key)]);
  return row?.id ?? null;
}

export async function heldCases(): Promise<Case[]> {
  const keys = await heldKeys();
  if (!isOpen || !keys.length) return [];
  return query<Case>("select * from cases where key_hash = any($1) order by created_at desc", [keys.map(hashKey)]);
}

/** The only way a page, action or route gets a case. Returns 404 unless this phone holds its key. */
export const requireCase = cache(async (id: string): Promise<{ c: Case; key: string }> => {
  const keys = await heldKeys();
  if (!/^[0-9a-f-]{36}$/.test(id) || !keys.length || !isOpen) notFound();
  const [row] = await query<Case & { key_hash: Buffer }>(
    "select * from cases where id::text = $1 and key_hash = any($2)",
    [id, keys.map(hashKey)],
  );
  if (!row) notFound();
  const { key_hash, ...c } = row;
  return { c, key: keys.find((k) => hashKey(k).equals(key_hash))! };
});

export const evidenceOf = (id: string) =>
  query<Evidence>(
    "select id, kind, storage_key, mime, bytes from evidence where case_id = $1 order by uploaded_at",
    [id],
  );
export const filingsOf = (id: string) =>
  query<Filing>("select id, authority, docket, filed_on from filings where case_id = $1 order by filed_on, authority desc", [id]);
export const eventsOf = (id: string) =>
  query<OutcomeEvent>(
    `select e.id, filing_id, kind, happened_on, replied_by, fixed, remedy, amount_paise, note
     from outcome_events e join filings f on f.id = e.filing_id
     where f.case_id = $1 and voided_at is null order by happened_on, e.id`,
    [id],
  );
