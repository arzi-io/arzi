import "server-only";
import { AwsClient } from "aws4fetch";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const { S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
const configured = S3_ENDPOINT && S3_BUCKET && S3_ACCESS_KEY_ID && S3_SECRET_ACCESS_KEY;

const s3 = configured
  ? new AwsClient({
      accessKeyId: S3_ACCESS_KEY_ID!,
      secretAccessKey: S3_SECRET_ACCESS_KEY!,
      service: "s3",
      region: process.env.S3_REGION || "auto",
    })
  : null;

const url = (key: string) => `${S3_ENDPOINT}/${S3_BUCKET}/${key}`;

function localPath(key: string): string {
  // On Vercel the disk disappears between requests, so losing evidence silently must be impossible.
  if (process.env.VERCEL) throw new Error("File storage is not configured: set the S3_* variables");
  return path.join(/* turbopackIgnore: true */ process.cwd(), ".data", key);
}

export async function putFile(key: string, body: Uint8Array<ArrayBuffer>, mime: string): Promise<void> {
  if (!s3) {
    const p = localPath(key);
    await mkdir(path.dirname(p), { recursive: true });
    return writeFile(p, body);
  }
  const res = await s3.fetch(url(key), { method: "PUT", body, headers: { "content-type": mime } });
  if (!res.ok) throw new Error(`Storage PUT failed: ${res.status}`);
}

export async function getFile(key: string): Promise<BodyInit> {
  if (!s3) return new Uint8Array(await readFile(localPath(key)));
  const res = await s3.fetch(url(key));
  if (!res.ok || !res.body) throw new Error(`Storage GET failed: ${res.status}`);
  return res.body;
}

export async function deleteFiles(keys: string[]): Promise<void> {
  for (const key of keys) {
    if (!s3) {
      await rm(localPath(key), { force: true });
      continue;
    }
    const res = await s3.fetch(url(key), { method: "DELETE" });
    if (!res.ok && res.status !== 404) throw new Error(`Storage DELETE failed: ${res.status}`);
  }
}
