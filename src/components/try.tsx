"use client";
import Link from "next/link";
import { useState } from "react";

type Options = Record<string, { label: string; says: string }>;

/** Builds the allegation text as you tap. Nothing leaves the page until "Start" is pressed. */
export function TryIt({ problems, via, reliefs }: { problems: Options; via: Options; reliefs: Options }) {
  const [p, setP] = useState<string[]>(["object"]);
  const [v, setV] = useState("delivery");
  const [r, setR] = useState<string[]>(["refund"]);
  const flip = (list: string[], key: string) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);
  const query = new URLSearchParams({ p: p.join(), v, r: r.join() });

  return (
    <div className="try">
      <div className="picks">
        <h2>What went wrong?</h2>
        <fieldset>
          <legend>Tap all that fit</legend>
          <div className="chips">
            {Object.entries(problems).map(([k, o]) => (
              <label key={k}>
                <input type="checkbox" checked={p.includes(k)} onChange={() => setP(flip(p, k))} />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>How did you buy it?</legend>
          <div className="chips">
            {Object.entries(via).map(([k, o]) => (
              <label key={k}>
                <input type="radio" name="try-via" checked={v === k} onChange={() => setV(k)} />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>What are you asking for?</legend>
          <div className="chips">
            {Object.entries(reliefs).map(([k, o]) => (
              <label key={k}>
                <input type="checkbox" checked={r.includes(k)} onChange={() => setR(flip(r, k))} />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="result">
        <div className="draft" aria-live="polite">
          <p className="tag">Your draft so far</p>
          <p>The complainant bought food {via[v].says}.</p>
          <p>
            <strong>The complainant alleges that:</strong>
          </p>
          {p.length ? <ul>{p.map((k) => <li key={k}>{problems[k].says}</li>)}</ul> : <p className="hint">Tap what went wrong and it appears here.</p>}
          {r.length > 0 && (
            <>
              <p>
                <strong>The complainant asks for:</strong>
              </p>
              <ul>{r.map((k) => <li key={k}>{reliefs[k].says}</li>)}</ul>
            </>
          )}
        </div>
        {p.includes("unwell") && (
          <p className="note">
            See a doctor first. In an emergency call <a href="tel:112">112</a>. The complaint can wait.
          </p>
        )}
        <Link href={`/start?${query}`} className="btn" prefetch={false}>
          Continue with this draft
        </Link>
      </div>
    </div>
  );
}

const DAYS = [0, 7, 15, 30, 45];

export function DayWalk({ stages }: { stages: { from: number; title: string; text: string }[] }) {
  const [day, setDay] = useState(0);
  const now = stages.findLast((s) => s.from <= day)!;
  return (
    <div className="walk">
      <input type="range" min={0} max={45} value={day} aria-label="Days since you submitted" aria-valuetext={`Day ${day}. ${now.title}`} onChange={(e) => setDay(Number(e.target.value))} />
      <div className="days">
        {DAYS.map((d) => (
          <button key={d} type="button" aria-pressed={day === d} aria-label={`Day ${d}`} onClick={() => setDay(d)}>
            {d}
          </button>
        ))}
      </div>
      <div className="slip now">
        <p className="tag">Day {day}</p>
        <p>
          <strong>{now.title}</strong>
          {now.text}
        </p>
      </div>
    </div>
  );
}
