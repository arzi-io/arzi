import { notFound } from "next/navigation";
import { recordOutcome } from "@/app/actions";
import { Submit } from "@/components/client";
import { Back, Choices, Field } from "@/components/ui";
import { filingsOf, requireCase } from "@/lib/access";
import { todayIST } from "@/lib/dates";
import { AUTHORITIES, FIXED, REMEDIES } from "@/lib/domain";

const ERRORS: Record<string, string> = {
  kind: "Choose what has happened.",
  date: "Choose a date between the day you submitted it and today.",
  who: "Choose who replied.",
  fixed: "Choose whether it was fixed.",
};

export default async function Outcome(p: {
  params: Promise<{ id: string; authority: string }>;
  searchParams: Promise<{ e?: string; kind?: string }>;
}) {
  const { id, authority } = await p.params;
  const { e, kind } = await p.searchParams;
  await requireCase(id);
  const filing = (await filingsOf(id)).find((f) => f.authority === authority);
  if (!filing) notFound();
  const a = AUTHORITIES[filing.authority];
  const { none: _, ...remedies } = REMEDIES;

  // The follow-up questions show and hide with CSS (:has), so this form needs no script.
  return (
    <>
      <Back href={`/case/${id}`}>Back</Back>
      <h1>What has happened?</h1>
      <p>
        {a.name}, {filing.docket}
      </p>
      <form action={recordOutcome.bind(null, id, filing.id)} className="outcome" noValidate>
        {e && ERRORS[e] && <p className="err" role="alert">{ERRORS[e]}</p>}
        <Choices
          legend="As of today"
          name="kind"
          type="radio"
          options={{ no_reply: "No reply yet", reply: "Someone replied", result: "It is over, fixed or not" }}
          value={[kind ?? ""]}
        />
        <div className="if-reply">
          <Choices legend="Who replied?" name="replied_by" type="radio" options={{ business: "The business", authority: a.short }} value={[]} />
        </div>
        <div className="if-result">
          <Choices legend="Was it fixed?" name="fixed" type="radio" options={FIXED} value={[]} />
          <div className="if-good">
            <Choices legend="What did you get?" name="remedy" type="radio" options={remedies} value={[]} />
            <Field id="amount" label="Amount received, in rupees" optional>
              <input id="amount" name="amount" inputMode="decimal" />
            </Field>
          </div>
        </div>
        <div className="if-either">
          <Field id="happened_on" label="On what date?">
            <input id="happened_on" name="happened_on" type="date" min={filing.filed_on} max={todayIST()} defaultValue={todayIST()} />
          </Field>
          <Field id="note" label="What did they say or do?" optional>
            <textarea id="note" name="note" rows={3} maxLength={1000} />
          </Field>
        </div>
        <Submit>Save</Submit>
      </form>
    </>
  );
}
