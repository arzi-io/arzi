-- A case is one incident. Fields fill in step by step, so most are nullable.
create table cases (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  key_hash bytea not null unique,            -- sha256 of the private link key
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  ready_at timestamptz,                      -- set once every required field is present
  consent_at timestamptz not null,
  consent_version text not null,

  incident_on date,
  bought_via text check (bought_via in ('outlet', 'delivery', 'packaged')),
  product_name text,
  batch_no text,
  problems text[] not null default '{}',
  narrative text,
  told_business text check (told_business in ('no', 'no_reply', 'refused', 'offered')),
  told_note text,

  biz_name text,
  biz_address text,
  biz_city text,
  biz_state text,
  biz_pincode text,
  fssai_no text,
  platform text,
  bill_no text,
  amount_paise integer check (amount_paise >= 0),

  name text,
  phone text,
  email text,
  address text,
  relief text[] not null default '{}',

  parent_name text,
  relation text check (relation in ('son', 'daughter', 'wife', 'child')),
  age integer,
  commission_place text
);
create index cases_unfinished on cases (updated_at) where ready_at is null;

create table evidence (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases on delete cascade,
  kind text not null check (kind in ('food', 'bill', 'outlet', 'other')),
  storage_key text not null unique,
  mime text not null,
  bytes integer not null,
  sha256 text not null,
  uploaded_at timestamptz not null default now()
);
create index on evidence (case_id);

-- One row per authority the person submitted to, with the text as it stood that day.
create table filings (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references cases on delete cascade,
  authority text not null check (authority in ('nch', 'fssai')),
  docket text not null,
  filed_on date not null,
  body_snapshot text not null,
  created_at timestamptz not null default now(),
  unique (case_id, authority)
);

-- Append only. A mistake is voided, never edited, so the history stays honest.
-- 'no_reply' matters: it separates "still silent on day 30" from "the user never came back".
create table outcome_events (
  id bigint generated always as identity primary key,
  filing_id uuid not null references filings on delete cascade,
  kind text not null check (kind in ('no_reply', 'reply', 'result')),
  happened_on date not null,
  recorded_at timestamptz not null default now(),
  replied_by text check (replied_by in ('business', 'authority')),
  fixed text check (fixed in ('yes', 'partly', 'no', 'stopped')),
  remedy text check (remedy in ('refund', 'replacement', 'written_reply', 'action_on_outlet', 'other', 'none')),
  amount_paise integer check (amount_paise >= 0),
  note text,
  voided_at timestamptz,
  check ((kind = 'reply') = (replied_by is not null)),
  check ((kind = 'result') = (fixed is not null))
);
create index on outcome_events (filing_id);

-- The asset: one row per filing, without the complainant's identity or words.
create view outcome_records as
with e as (
  select filing_id,
    min(happened_on) filter (where kind = 'reply' or fixed in ('yes', 'partly')) as first_reply_on,
    max(happened_on) filter (where kind = 'no_reply') as last_silent_on,
    max(happened_on) as last_heard_on
  from outcome_events where voided_at is null group by filing_id
), r as (
  select distinct on (filing_id) filing_id, fixed, remedy, amount_paise, happened_on
  from outcome_events where voided_at is null and kind = 'result'
  order by filing_id, happened_on desc, id desc
)
select f.id as filing_id, f.authority, f.filed_on,
  c.biz_name, c.biz_city, c.biz_state, c.fssai_no, c.platform, c.bought_via, c.problems,
  c.amount_paise as paid_paise,
  case when r.fixed is not null then 'closed'
       when e.first_reply_on is not null then 'replied'
       when e.last_silent_on is not null then 'silent'
       else 'unknown' end as status,
  e.first_reply_on,
  e.first_reply_on - f.filed_on as days_to_first_reply,
  e.last_silent_on - f.filed_on as confirmed_silent_days,
  r.fixed, r.remedy, r.amount_paise as recovered_paise,
  r.happened_on - f.filed_on as days_to_result,
  e.last_heard_on
from filings f
join cases c on c.id = f.case_id
left join e on e.filing_id = f.id
left join r on r.filing_id = f.id;

create table rate_limits (
  key text not null,
  hour timestamptz not null,
  n integer not null default 1,
  primary key (key, hour)
);
