/**
 * Arzi takes complaints only when it can keep them. Without a database, or on Vercel without the
 * private bucket, the site shows itself as a preview and collects nothing.
 */
export const isOpen =
  !!process.env.DATABASE_URL &&
  (!process.env.VERCEL ||
    !!(process.env.S3_ENDPOINT && process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY));
