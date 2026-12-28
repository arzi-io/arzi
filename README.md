# Arzi

A free mobile web app for food complaints in India. It writes an NCH grievance, an FSSAI complaint and a draft
affidavit, then tracks each docket and records what came of it. It also has plain guides to where food complaints go.

It is free, needs no account, and is an independent project. It is not a government service, a lawyer or a filing
service: people submit their own complaints on the official websites.

## Rules for every change

- No legal advice. General information only, with its source.
- Every claim is labelled as the complainant's allegation (`src/lib/documents.ts`, enforced in `tests/lib.test.ts`).
- No promises about outcomes. Arzi is never described as a lawyer or a filing service. The user submits; Arzi does not.

## Run it

```sh
npm install
cp .env.example .env.local     # only DATABASE_URL is needed locally; files go to ./.data
DATABASE_URL=... npm run migrate
npm run dev
```

`npm test` covers the documents, tracking and validation. `npm run test:e2e` walks the whole flow in Chrome at 360 px
against a running production build and fails if any page passes 200 KB.

## Deploy

Vercel, plus a Postgres database and a private S3-compatible bucket. Neon's free plan has
both. Set the variables in `.env.example` and deploy: the build applies new files in `db/` first. `vercel.json` puts
functions in Singapore, the nearest region where Neon offers storage, and schedules the daily clean-up of unfinished
complaints.

Vercel Blob is not used: its free plan allows 2,000 uploads a month, and going over locks every stored file for 30 days.

On Vercel the site is a preview until every key is set and `SITE_OPEN` is `yes`: it says so on every page and collects
nothing. Opening it is a separate, deliberate step: set `SITE_OPEN` and redeploy.

## The outcome record

`outcome_events` is append only. A mistake is voided, never edited. "No reply yet" is stored too, because it separates a
business that is still silent from a user who never came back. The `outcome_records` view gives one row per filing
without the complainant's identity or words:

```sql
select biz_state, authority, count(*) as filings,
  percentile_cont(0.5) within group (order by days_to_first_reply) as median_days_to_reply,
  avg((fixed = 'yes')::int) filter (where fixed is not null) as share_fixed
from outcome_records group by 1, 2;
```

## Search engines

Titles, descriptions, canonical links, `sitemap.xml` and structured data are built in. Guides live in
`src/lib/guides.tsx`. Set `SITE_URL` once there is a domain, and `GOOGLE_SITE_VERIFICATION` for Search Console. A
preview without a database asks not to be indexed.

## Access

No accounts. Each case has a random key in its private link; the database stores only the hash, and the phone keeps the
key in an httpOnly cookie. `requireCase` in `src/lib/access.ts` is the only way to load a case.

## Contributing and licence

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). Released under
[AGPL-3.0](LICENSE): if you run a changed copy as a service, share your changes.
