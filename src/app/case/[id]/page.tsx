import Link from "next/link";
import { redirect } from "next/navigation";
import { deleteCase, undoOutcome } from "@/app/actions";
import { SaveLink, Submit } from "@/components/client";
import { DayStrip } from "@/components/ui";
import { eventsOf, evidenceOf, filingsOf, requireCase } from "@/lib/access";
import { rupees, showDate, todayIST } from "@/lib/dates";
import { AUTHORITIES, FIXED, REMEDIES } from "@/lib/domain";
import { firstUnfinished } from "@/lib/fields";
import { NCH_DAYS, track, twoYearNote, unresolved, type Tracking } from "@/lib/timeline";
import type { Authority, Case, OutcomeEvent } from "@/lib/types";

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { c, key } = await requireCase(id);
  const todo = firstUnfinished(c);
  const [files, filings, events] = await Promise.all([evidenceOf(id), filingsOf(id), eventsOf(id)]);
  if (todo) redirect(`/case/${id}/${todo === "what" && !files.length && !c.narrative ? "photos" : todo}`);

  const today = todayIST();
  const tracked = filings.map((f) => track(f, events, today));
  const toFile = (["nch", "fssai"] as Authority[]).filter((a) => !filings.some((f) => f.authority === a));

  return (
    <>
      <p className="count">{c.ref}</p>
      <h1>{c.biz_name}</h1>

      {tracked.map((t) => <Slip key={t.filing.id} c={c} t={t} />)}

      {toFile.length > 0 && (
        <section>
          <h2>{filings.length ? "Not submitted yet" : "Your complaints are written"}</h2>
          {!filings.length && <p>Read each one, submit it on the official website, then enter the number you get.</p>}
          <ul className="list">
            {toFile.map((a) => (
              <li key={a}>
                <Link href={`/case/${id}/doc/${a}`}>
                  <strong>{a === "nch" ? "Consumer grievance" : "Food safety complaint"}</strong>
                  <span>{AUTHORITIES[a].name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2>If it is not fixed</h2>
        {unresolved(tracked) && <p>You have not recorded a full fix. This is general information about what exists beyond NCH.</p>}
        <p>
          NCH works before any court case. Its website says a person who is not satisfied can go to a consumer commission.
          Complaints there are filed on <a href="https://e-jagriti.gov.in" rel="noreferrer">e-Jagriti</a> with a notarised
          affidavit.
        </p>
        <p>{twoYearNote(c)}</p>
        <ul className="list">
          <li>
            <Link href={`/case/${id}/${c.parent_name ? "doc/affidavit" : "affidavit"}`}>
              <strong>Draft affidavit</strong>
              <span>To read, print and take to a notary</span>
            </Link>
          </li>
        </ul>
        <p className="hint">Whether to do this is your decision. A lawyer or your District Legal Services Authority can advise you.</p>
      </section>

      {events.length > 0 && (
        <section>
          <h2>What has happened</h2>
          <ol className="log">
            {[...events].reverse().map((e) => (
              <li key={e.id}>
                <time dateTime={e.happened_on}>{showDate(e.happened_on)}</time>
                <p>{describe(e, filings.find((f) => f.id === e.filing_id)!.authority)}</p>
                {e.note && <p className="quote">{e.note}</p>}
                <form action={undoOutcome.bind(null, id, e.id)}>
                  <button className="link">Remove this entry</button>
                </form>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="note">
        <h2>Keep your private link</h2>
        <p>There is no password. This link is the only way back in on another phone, or if you clear Chrome. Do not post it.</p>
        <SaveLink path={`/k/${key}`} refNo={c.ref} />
      </section>

      <section>
        <h2>Change something</h2>
        <ul className="inline">
          <li><Link href={`/case/${id}/photos`}>Photos ({files.length})</Link></li>
          <li><Link href={`/case/${id}/what`}>What happened</Link></li>
          <li><Link href={`/case/${id}/where`}>Business</Link></li>
          <li><Link href={`/case/${id}/you`}>Your details</Link></li>
        </ul>
        {filings.length > 0 && <p className="hint">Changes here do not reach a complaint you have already submitted.</p>}
        <details id="delete">
          <summary>Delete this complaint</summary>
          <form action={deleteCase.bind(null, id)}>
            <p>This removes your answers, photos and results for good. It does not withdraw a complaint you submitted.</p>
            <label className="tick">
              <input type="checkbox" name="sure" value="yes" required />
              <span>Yes, delete everything</span>
            </label>
            <Submit className="btn danger">Delete</Submit>
          </form>
        </details>
      </section>
    </>
  );
}

function headline(t: Tracking): string {
  if (t.result) return { yes: "Fixed", partly: "Partly fixed", no: "Closed, not fixed", stopped: "Stopped" }[t.result.fixed!];
  if (t.firstReply) return `Replied in ${days(t.daysToReply!)}`;
  return t.day === 0 ? "Submitted today" : `Day ${t.day}, no reply recorded`;
}

function Slip({ c, t }: { c: Case; t: Tracking }) {
  const a = AUTHORITIES[t.filing.authority];
  const tone = t.result ? (t.result.fixed === "yes" || t.result.fixed === "partly" ? "good" : "done") : t.overLimit ? "late" : "wait";
  const calendar =
    t.nextCheck &&
    "https://calendar.google.com/calendar/render?" +
      new URLSearchParams({
        action: "TEMPLATE",
        text: "Check my complaint and update Arzi",
        dates: `${t.nextCheck.replaceAll("-", "")}/${t.nextCheck.replaceAll("-", "")}`,
      });
  return (
    <section className="slip">
      <div className="sliphead">
        <h2>{a.short}</h2>
        <p>{headline(t)}</p>
      </div>
      <p className="docket">
        <span>{a.idName}</span> {t.filing.docket}
      </p>
      <DayStrip day={t.day} limit={t.filing.authority === "nch" ? NCH_DAYS : null} tone={tone} />
      {t.result ? (
        <p>Closed after {days(t.day)}. Thank you for recording it.</p>
      ) : (
        <>
          <p>
            {t.filing.authority === "nch"
              ? t.overLimit
                ? "NCH says a grievance may take up to 30 days. That has passed."
                : "NCH says a grievance may take up to 30 days."
              : "We found no response time published by FSSAI."}{" "}
            {t.checkDue ? "It is time to check." : `Check again on ${showDate(t.nextCheck!)}.`}
          </p>
          <p>
            <Link className={t.checkDue ? "btn" : "btn quiet"} href={`/case/${c.id}/outcome/${t.filing.authority}`}>
              {t.firstReply ? "Was it fixed?" : "Did they reply?"}
            </Link>
          </p>
          <ul className="inline">
            <li><a href={a.site} rel="noreferrer">Check its status</a></li>
            <li><a href={`tel:${a.phone}`}>Call {a.short}</a></li>
            {!t.checkDue && <li><a href={calendar!} rel="noreferrer">Remind me</a></li>}
          </ul>
        </>
      )}
    </section>
  );
}

function describe(e: OutcomeEvent, authority: Authority): string {
  const who = AUTHORITIES[authority].short;
  if (e.kind === "no_reply") return `${who}: no reply yet`;
  if (e.kind === "reply") return `${who}: ${e.replied_by === "business" ? "the business" : "the authority"} replied`;
  const got = [e.remedy && REMEDIES[e.remedy], e.amount_paise !== null && rupees(e.amount_paise)].filter(Boolean).join(", ");
  return `${who}: ${FIXED[e.fixed!]}${got ? ` (${got})` : ""}`;
}
