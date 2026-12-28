import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { recordFiling } from "@/app/actions";
import { Copy, Print, Submit } from "@/components/client";
import { Back, Field, Files } from "@/components/ui";
import { eventsOf, evidenceOf, filingsOf, requireCase } from "@/lib/access";
import { showDate, todayIST } from "@/lib/dates";
import { affidavit, complaintText } from "@/lib/documents";
import { AUTHORITIES } from "@/lib/domain";
import { firstUnfinished, problemsIn } from "@/lib/fields";
import type { Authority, Case, Evidence } from "@/lib/types";

export default async function DocPage(p: {
  params: Promise<{ id: string; doc: string }>;
  searchParams: Promise<{ check?: string }>;
}) {
  const { id, doc } = await p.params;
  const { c } = await requireCase(id);
  if (firstUnfinished(c)) redirect(`/case/${id}`);
  const files = await evidenceOf(id);
  if (doc === "affidavit") return <AffidavitDoc c={c} files={files} />;
  if (doc !== "nch" && doc !== "fssai") notFound();
  return <Complaint c={c} files={files} authority={doc} check={!!(await p.searchParams).check} />;
}

async function Complaint({ c, files, authority, check }: { c: Case; files: Evidence[]; authority: Authority; check: boolean }) {
  const a = AUTHORITIES[authority];
  const filed = (await filingsOf(c.id)).find((f) => f.authority === authority);
  const text = complaintText(authority, c, files);
  return (
    <>
      <div className="screen">
        <Back href={`/case/${c.id}`}>Back</Back>
        <h1>{authority === "nch" ? "Consumer grievance" : "Food safety complaint"}</h1>
        <p>For the {a.name}. Read it first. If something is wrong, change it before you submit.</p>
      </div>
      <article className="paper plain">{text}</article>
      <div className="screen">
        <div className="row">
          <Copy text={text} label="Copy the text" />
          <Print />
        </div>
        {files.length > 0 && (
          <>
            <h2>Files to attach</h2>
            <Files caseId={c.id} files={files} />
            {authority === "fssai" && files.some((f) => f.mime === "application/pdf") && (
              <p className="hint">Food Safety Connect is reported to take only JPG and PNG. Take a screenshot of any PDF.</p>
            )}
          </>
        )}
        <h2>Submit it</h2>
        <ol>{a.how.map((h) => <li key={h}>{h}</li>)}</ol>
        <p>
          <a className="btn quiet" href={a.site} target="_blank" rel="noreferrer">{a.siteLabel}</a>
        </p>
        <p className="hint">
          The website may look different from these steps. You can also call <a href={`tel:${a.phone}`}>{a.phone}</a>.
        </p>

        <section className="slip" id="submitted">
          <h2>{filed ? "Submitted" : "I have submitted it"}</h2>
          {filed ? (
            <>
              <p className="docket"><span>{a.idName}</span> {filed.docket}</p>
              <p>On {showDate(filed.filed_on)}. <Link href={`/case/${c.id}`}>See what is next</Link></p>
            </>
          ) : (
            <form action={recordFiling.bind(null, c.id, authority)}>
              {check && <p className="err" role="alert">Enter the number, and a date from the day it happened up to today.</p>}
              <Field id="docket" label={a.idName}>
                <input id="docket" name="docket" required autoComplete="off" maxLength={60} />
              </Field>
              <Field id="filed_on" label="Date submitted">
                <input id="filed_on" name="filed_on" type="date" required max={todayIST()} defaultValue={todayIST()} />
              </Field>
              <Submit>Start tracking</Submit>
            </form>
          )}
        </section>
      </div>
    </>
  );
}

async function AffidavitDoc({ c, files }: { c: Case; files: Evidence[] }) {
  if (Object.keys(problemsIn("affidavit", c)).length) redirect(`/case/${c.id}/affidavit`);
  const a = affidavit(c, files, await filingsOf(c.id), await eventsOf(c.id));
  return (
    <>
      <div className="screen">
        <Back href={`/case/${c.id}`}>Back</Back>
        <h1>Draft affidavit</h1>
        <p>
          You swear to this in front of a notary, and a false statement in it is an offence. Read every line and change
          anything that is not true. Do not sign it before you are with the notary.
        </p>
        <p>Commissions differ in the format and stamp paper they accept. Ask the notary or the commission before you print.</p>
      </div>
      <article className="paper affidavit">
        <p className="c"><strong>{a.court}</strong></p>
        <p className="c">{a.number}</p>
        <p>{a.complainant}</p>
        <p className="r">… Complainant</p>
        <p className="c">Versus</p>
        <p>{a.opposite}</p>
        <p className="r">… Opposite Party</p>
        <p className="c"><strong>{a.title}</strong></p>
        <p>{a.opening}</p>
        <ol>
          {a.paras.map((x) => (
            <li key={x.text}>
              {x.text}
              {x.items && <ol type="a">{x.items.map((i) => <li key={i}>{i}</li>)}</ol>}
            </li>
          ))}
        </ol>
        <p className="r sign">Signature of deponent</p>
        <div className="together">
          <p className="c"><strong>VERIFICATION</strong></p>
          <p>{a.verification}</p>
          <p className="r sign">Signature of deponent</p>
          <p>{a.attestation}</p>
          <p className="sign">Notary (signature, seal and date)</p>
        </div>
      </article>
      <div className="screen">
        <div className="row">
          <a className="btn" href={`/case/${c.id}/affidavit.docx`} download>Download for Word</a>
          <Print />
        </div>
        <p><Link href={`/case/${c.id}/affidavit`}>Change your details</Link></p>
      </div>
    </>
  );
}
