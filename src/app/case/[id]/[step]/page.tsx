import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import { removeEvidence, saveStep } from "@/app/actions";
import { Submit, Uploader } from "@/components/client";
import { Back, Choices, Field } from "@/components/ui";
import { evidenceOf, requireCase } from "@/lib/access";
import { todayIST } from "@/lib/dates";
import { BOUGHT_VIA, EVIDENCE, MAX_FILES, PROBLEMS, RELIEFS, STATES, TOLD } from "@/lib/domain";
import { firstUnfinished, problemsIn, STEPS, type Step } from "@/lib/fields";
import type { Case, EvidenceKind } from "@/lib/types";

const TITLES: Record<Step, string> = {
  photos: "Add your photos",
  what: "What happened?",
  where: "Where did you buy it?",
  you: "Your details",
  affidavit: "Details for the affidavit",
};
const labels = (o: Record<string, { label: string }>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.label]));

export default async function StepPage(p: {
  params: Promise<{ id: string; step: string }>;
  searchParams: Promise<{ check?: string }>;
}) {
  const { id, step: raw } = await p.params;
  if (!Object.hasOwn(TITLES, raw)) notFound();
  const step = raw as Step;
  const { c } = await requireCase(id);
  if (step === "affidavit" && firstUnfinished(c)) redirect(`/case/${id}`);
  const errors = (await p.searchParams).check ? problemsIn(step, c) : {};
  const n = STEPS.indexOf(step as (typeof STEPS)[number]);
  const back = n > 0 ? `/case/${id}/${STEPS[n - 1]}` : `/case/${id}`;

  return (
    <>
      {(n !== 0 || c.ready_at) && <Back href={c.ready_at ? `/case/${id}` : back}>Back</Back>}
      {n >= 0 && <p className="count">Step {n + 1} of {STEPS.length}</p>}
      <h1>{TITLES[step]}</h1>
      {Object.keys(errors).length > 0 && (
        <p className="err" role="alert">Your answers are saved. Fix the parts marked in red to continue.</p>
      )}
      {step === "photos" ? (
        <Photos c={c} />
      ) : (
        <form action={saveStep.bind(null, id, step)} noValidate>
          {FORMS[step](c, errors)}
          <Submit>{step === "you" || step === "affidavit" ? "Save and see your documents" : "Save and continue"}</Submit>
        </form>
      )}
    </>
  );
}

async function Photos({ c }: { c: Case }) {
  const files = await evidenceOf(c.id);
  return (
    <>
      <p>Keep the food sealed in a bag in the fridge if you can, and keep the bill. An officer may ask for them.</p>
      {(Object.keys(EVIDENCE) as EvidenceKind[]).map((kind) => {
        const mine = files.filter((f) => f.kind === kind);
        return (
          <section key={kind} className="shot">
            <h2>{EVIDENCE[kind].label}</h2>
            <p className="hint">{EVIDENCE[kind].hint}</p>
            {mine.length > 0 && (
              <ul className="thumbs">
                {mine.map((f, i) => (
                  <li key={f.id}>
                    {f.mime === "application/pdf" ? (
                      <a className="pdf" href={`/case/${c.id}/evidence/${f.id}`}>PDF</a>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element -- private file, must not pass through the image cache
                      <img src={`/case/${c.id}/evidence/${f.id}`} alt={`${EVIDENCE[kind].label}, photo ${i + 1}`} loading="lazy" />
                    )}
                    <form action={removeEvidence.bind(null, c.id, f.id)}>
                      <button className="link" aria-label={`Remove ${EVIDENCE[kind].label}, file ${i + 1}`}>Remove</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            {files.length < MAX_FILES && (
              <Uploader caseId={c.id} kind={kind} label={EVIDENCE[kind].label} more={mine.length > 0} />
            )}
          </section>
        );
      })}
      <p>
        <Link className={files.length ? "btn" : "btn quiet"} href={`/case/${c.id}/${c.ready_at ? "" : "what"}`}>
          {files.length ? "Continue" : "Continue without photos"}
        </Link>
      </p>
    </>
  );
}

type Errors = Record<string, string>;

const FORMS: Record<Exclude<Step, "photos">, (c: Case, e: Errors) => ReactNode> = {
  what: (c, e) => (
    <>
      <Field id="incident_on" label="Date it happened" error={e.incident_on}>
        <input id="incident_on" name="incident_on" type="date" max={todayIST()} defaultValue={c.incident_on ?? ""} />
      </Field>
      <Field id="product_name" label="What did you buy?" optional>
        <input id="product_name" name="product_name" placeholder="Paneer roll" defaultValue={c.product_name ?? ""} />
      </Field>
      <Choices legend="What was wrong?" hint="Choose all that fit." name="problems" type="checkbox" options={labels(PROBLEMS)} value={c.problems} error={e.problems} />
      <Field id="narrative" label="Say what happened" hint="Write only what you saw yourself, in any language. It goes into your complaint word for word." error={e.narrative}>
        <textarea id="narrative" name="narrative" rows={7} maxLength={4000} aria-describedby="narrative-hint" defaultValue={c.narrative ?? ""} />
      </Field>
      <Field id="batch_no" label="Batch or lot number" hint="Printed on the packet." optional>
        <input id="batch_no" name="batch_no" defaultValue={c.batch_no ?? ""} />
      </Field>
      <Choices legend="Did you tell the business?" name="told_business" type="radio" options={TOLD} value={[c.told_business ?? "no"]} />
      <Field id="told_note" label="What did they say?" optional>
        <textarea id="told_note" name="told_note" rows={2} maxLength={1000} defaultValue={c.told_note ?? ""} />
      </Field>
    </>
  ),
  where: (c, e) => (
    <>
      <Choices legend="How did you buy it?" name="bought_via" type="radio" options={BOUGHT_VIA} value={[c.bought_via ?? ""]} error={e.bought_via} />
      <Field id="biz_name" label="Name of the business" hint="As written on the bill, the board or the packet." error={e.biz_name}>
        <input id="biz_name" name="biz_name" autoComplete="off" defaultValue={c.biz_name ?? ""} />
      </Field>
      <div className="only-delivery">
        <Field id="platform" label="Which app?" optional>
          <input id="platform" name="platform" autoComplete="off" defaultValue={c.platform ?? ""} />
        </Field>
      </div>
      <Field id="biz_address" label="Shop number, street and area" optional>
        <textarea id="biz_address" name="biz_address" rows={2} autoComplete="off" defaultValue={c.biz_address ?? ""} />
      </Field>
      <Field id="biz_city" label="City or district" error={e.biz_city}>
        <input id="biz_city" name="biz_city" autoComplete="off" defaultValue={c.biz_city ?? ""} />
      </Field>
      <Field id="biz_state" label="State" error={e.biz_state}>
        <select id="biz_state" name="biz_state" defaultValue={c.biz_state ?? ""}>
          <option value="">Choose</option>
          {STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
      <Field id="biz_pincode" label="PIN code" optional error={e.biz_pincode}>
        <input id="biz_pincode" name="biz_pincode" inputMode="numeric" autoComplete="off" defaultValue={c.biz_pincode ?? ""} />
      </Field>
      <Field id="fssai_no" label="FSSAI number" hint="14 digits, printed on most bills and packets." optional error={e.fssai_no}>
        <input id="fssai_no" name="fssai_no" inputMode="numeric" autoComplete="off" defaultValue={c.fssai_no ?? ""} />
      </Field>
      <Field id="bill_no" label="Bill or order number" optional>
        <input id="bill_no" name="bill_no" autoComplete="off" defaultValue={c.bill_no ?? ""} />
      </Field>
      <Field id="amount_paise" label="Amount you paid, in rupees" optional>
        <input id="amount_paise" name="amount_paise" inputMode="decimal" autoComplete="off" defaultValue={c.amount_paise === null ? "" : c.amount_paise / 100} />
      </Field>
    </>
  ),
  you: (c, e) => (
    <>
      <p>These go on your complaint so the authority can reach you.</p>
      <Field id="name" label="Full name" error={e.name}>
        <input id="name" name="name" autoComplete="name" defaultValue={c.name ?? ""} />
      </Field>
      <Field id="phone" label="Mobile number" error={e.phone}>
        <input id="phone" name="phone" type="tel" autoComplete="tel" defaultValue={c.phone ?? ""} />
      </Field>
      <Field id="email" label="Email" optional error={e.email}>
        <input id="email" name="email" type="email" autoComplete="email" defaultValue={c.email ?? ""} />
      </Field>
      <Field id="address" label="Your address" optional>
        <textarea id="address" name="address" rows={3} autoComplete="street-address" defaultValue={c.address ?? ""} />
      </Field>
      <Choices legend="What are you asking the business for?" name="relief" type="checkbox" options={labels(RELIEFS)} value={c.relief} error={e.relief} />
    </>
  ),
  affidavit: (c, e) => (
    <>
      <p>An affidavit names the person signing it this way.</p>
      <Choices legend={`${c.name} is the`} name="relation" type="radio" options={{ son: "Son of", daughter: "Daughter of", wife: "Wife of", child: "Child of" }} value={[c.relation ?? ""]} error={e.relation} />
      <Field id="parent_name" label="Name of that parent or husband" error={e.parent_name}>
        <input id="parent_name" name="parent_name" autoComplete="off" defaultValue={c.parent_name ?? ""} />
      </Field>
      <Field id="age" label="Your age" error={e.age}>
        <input id="age" name="age" inputMode="numeric" defaultValue={c.age ?? ""} />
      </Field>
      <Field id="address" label="Your full address" error={e.address}>
        <textarea id="address" name="address" rows={3} autoComplete="street-address" defaultValue={c.address ?? ""} />
      </Field>
      <Field id="commission_place" label="District of the consumer commission" hint="Leave it blank if you have not decided. You can write it in by hand." optional>
        <input id="commission_place" name="commission_place" autoComplete="off" defaultValue={c.commission_place ?? ""} />
      </Field>
    </>
  ),
};
