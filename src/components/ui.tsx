import Link from "next/link";
import type { ReactNode } from "react";
import { EVIDENCE } from "@/lib/domain";
import type { Evidence } from "@/lib/types";

export function Field(p: { id: string; label: string; hint?: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className={p.error ? "field bad" : "field"}>
      <label htmlFor={p.id}>
        {p.label} {p.optional && <span className="opt">optional</span>}
      </label>
      {p.hint && <p className="hint" id={`${p.id}-hint`}>{p.hint}</p>}
      {p.children}
      {p.error && <p className="err">{p.error}</p>}
    </div>
  );
}

export function Choices(p: {
  legend: string;
  hint?: string;
  name: string;
  type: "radio" | "checkbox";
  options: Record<string, string>;
  value: string[];
  error?: string;
  required?: boolean;
}) {
  return (
    <fieldset className={p.error ? "field bad" : "field"}>
      <legend>{p.legend}</legend>
      {p.hint && <p className="hint">{p.hint}</p>}
      <div className="choices">
        {Object.entries(p.options).map(([v, label]) => (
          <label key={v}>
            <input type={p.type} name={p.name} value={v} defaultChecked={p.value.includes(v)} required={p.type === "radio" && p.required} />
            <span>{label}</span>
          </label>
        ))}
      </div>
      {p.error && <p className="err">{p.error}</p>}
    </fieldset>
  );
}

/** The run of days since filing. The tick is the limit the authority itself states, when it states one. */
export function DayStrip({ day, limit, tone }: { day: number; limit: number | null; tone: "wait" | "good" | "late" | "done" }) {
  const span = Math.max(day, limit ?? 30, 30) * 1.12;
  return (
    <div className={`strip ${tone}`} aria-hidden="true">
      <i style={{ width: `${Math.max(2, (day / span) * 100)}%` }} />
      {limit && (
        <b style={{ left: `${(limit / span) * 100}%` }}>
          <span>day {limit}</span>
        </b>
      )}
    </div>
  );
}

export function Files({ caseId, files }: { caseId: string; files: Evidence[] }) {
  return (
    <ul className="files">
      {files.map((f) => (
        <li key={f.id}>
          <a href={`/case/${caseId}/evidence/${f.id}?download`} download>
            {EVIDENCE[f.kind].label} <span>{f.mime === "application/pdf" ? "PDF" : "photo"}, {Math.ceil(f.bytes / 1000)} KB</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Back({ href, children }: { href: string; children: ReactNode }) {
  return (
    <p className="back">
      <Link href={href}>← {children}</Link>
    </p>
  );
}

/** Structured data for search engines. `<` is escaped so the text can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
