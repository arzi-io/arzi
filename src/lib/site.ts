/** The public address, without a trailing slash. Vercel supplies the project's own domain; SITE_URL overrides it. */
export const SITE =
  process.env.SITE_URL?.replace(/\/+$/, "") ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
