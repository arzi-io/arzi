const NEEDED = ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY", "CRON_SECRET"];

/**
 * Arzi takes complaints only when it can keep them and someone has decided to open it. On Vercel that means every key
 * is set and SITE_OPEN is "yes", so adding keys and redeploying never opens the site by accident. Otherwise the site
 * shows itself as a preview and collects nothing.
 */
export const isOpen =
  !!process.env.DATABASE_URL && (!process.env.VERCEL || (process.env.SITE_OPEN === "yes" && NEEDED.every((k) => process.env[k])));
