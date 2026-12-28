import assert from "node:assert/strict";
import { test } from "node:test";
import { addYears, daysBetween, isDate, todayIST } from "../src/lib/dates";
import { affidavit, ALLEGATION_NOTE, complaintText } from "../src/lib/documents";
import { firstUnfinished, parseRupees, problemsIn, readStep } from "../src/lib/fields";
import { track, unresolved } from "../src/lib/timeline";
import type { Case, Evidence, Filing, OutcomeEvent } from "../src/lib/types";

const c: Case = {
  id: "x", ref: "ARZ-TEST", created_at: new Date(), ready_at: null, incident_on: "2026-12-01", bought_via: "delivery",
  product_name: "Paneer roll", batch_no: null, problems: ["object", "unwell"], narrative: "I found an insect inside the roll.",
  told_business: "no_reply", told_note: null, biz_name: "Test Foods", biz_address: null, biz_city: "Pune", biz_state: "Maharashtra",
  biz_pincode: "411001", fssai_no: null, platform: "AppName", bill_no: "B1", amount_paise: 25050, name: "A Person", phone: "9876543210",
  email: null, address: "1 Road, Pune", relief: ["refund"], parent_name: "B Person", relation: "daughter", age: 30, commission_place: null,
};
const files: Evidence[] = [{ id: "1", kind: "bill", storage_key: "k", mime: "image/jpeg", bytes: 1 }];
const nch: Filing = { id: "f1", authority: "nch", docket: "D1", filed_on: "2026-12-05" };
let n = 0;
const ev = (o: Partial<OutcomeEvent>): OutcomeEvent => ({
  id: String(++n), filing_id: "f1", kind: "no_reply", happened_on: "2026-12-12", replied_by: null, fixed: null, remedy: null,
  amount_paise: null, note: null, ...o,
});

test("today is the date in India, not UTC", () => {
  assert.equal(todayIST(new Date("2026-12-27T19:00:00Z")), "2026-12-28");
});
test("dates", () => {
  assert.equal(isDate("2026-02-30"), false);
  assert.equal(addYears("2028-02-29", 2), "2030-02-28");
  assert.equal(daysBetween("2026-12-05", "2027-01-04"), 30);
});
test("rupees", () => {
  assert.equal(parseRupees("₹1,250.5"), 125050);
  assert.equal(parseRupees("abc"), null);
  assert.equal(parseRupees("-5"), null);
});
test("a step reads only its own fields and known choices", () => {
  const f = new FormData();
  f.set("narrative", "hello"); f.append("problems", "object"); f.append("problems", "constructor"); f.set("key_hash", "x");
  const v = readStep("what", f);
  assert.deepEqual(v.problems, ["object"]);
  assert.ok(!("key_hash" in v));
});
test("missing and future values are flagged", () => {
  assert.ok(problemsIn("what", { ...c, incident_on: "2027-01-01" }, "2026-12-28").incident_on);
  assert.ok(problemsIn("where", { ...c, fssai_no: "123" }).fssai_no);
  assert.equal(firstUnfinished({ ...c, name: null }), "you");
});
test("every claim in a complaint is marked as an allegation", () => {
  for (const a of ["nch", "fssai"] as const) {
    const t = complaintText(a, c, files);
    assert.ok(t.includes(ALLEGATION_NOTE));
    assert.ok(t.indexOf("THE COMPLAINANT ALLEGES THAT") < t.indexOf("foreign object"));
    assert.ok(t.indexOf("ALLEGATION IN THEIR OWN WORDS") < t.indexOf("I found an insect"));
    assert.ok(!/undefined|null/.test(t));
  }
  assert.ok(!complaintText("fssai", c, files).includes("refund"));
});
test("affidavit marks allegations and carries the docket history", () => {
  const a = affidavit(c, files, [nch], [ev({})]);
  const text = a.paras.map((p) => [p.text, ...(p.items ?? [])].join(" ")).join("\n");
  assert.match(text, /I allege that: there was a foreign object/);
  assert.match(text, /number D1\. I had received no reply as of 12 December 2026/);
  assert.match(a.verification, new RegExp(`1 to ${a.paras.length} `));
});
test("tracking: checks fall on days 7, 15, 30, then every 30", () => {
  const at = (events: OutcomeEvent[], today: string) => track(nch, events, today);
  assert.equal(at([], "2026-12-06").nextCheck, "2026-12-12");
  assert.equal(at([], "2026-12-28").checkDue, true);
  assert.equal(at([ev({ happened_on: "2026-12-12" })], "2026-12-12").nextCheck, "2026-12-20");
  assert.equal(at([ev({ happened_on: "2027-01-10" })], "2027-01-10").nextCheck, "2027-02-03");
  assert.equal(at([], "2027-01-04").overLimit, false);
  assert.equal(at([], "2027-01-05").overLimit, true);
});
test("tracking: a fix counts as the first reply, a closure without one does not", () => {
  const fixed = track(nch, [ev({ kind: "result", fixed: "yes", happened_on: "2026-12-15" })], "2026-12-28");
  assert.equal(fixed.daysToReply, 10);
  assert.equal(fixed.status, "closed");
  assert.equal(fixed.day, 10);
  const shut = track(nch, [ev({ kind: "result", fixed: "no", happened_on: "2026-12-15" })], "2026-12-28");
  assert.equal(shut.daysToReply, null);
  assert.equal(unresolved([shut]), true);
  assert.equal(unresolved([shut, fixed]), false);
});
