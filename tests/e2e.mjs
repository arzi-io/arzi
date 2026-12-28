// Walks the whole flow in Chrome at 360 px against a running server, and checks page weight.
// BASE_URL=http://localhost:3000 CHROME=/usr/bin/google-chrome SHOTS=./shots node tests/e2e.mjs
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import pg from "pg";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const shots = process.env.SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const phone = { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: "Asia/Kolkata", locale: "en-IN" };
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome" });
const ctx = await browser.newContext({ ...phone, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
const problems = [];
page.on("pageerror", (e) => problems.push(String(e)));
page.on("console", (m) => m.type() === "error" && problems.push(`${m.text()} ${m.location().url}`));

async function look(name) {
  await page.waitForLoadState("networkidle");
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(wide <= 0, `${name} scrolls sideways by ${wide}px`);
  const small = await page.$$eval("button, .btn, .choices label, input:not([type=file]):not([type=checkbox]):not([type=radio]), select", (els) =>
    els.filter((e) => e.offsetParent && e.getBoundingClientRect().height < 44).map((e) => e.outerHTML.slice(0, 80)));
  assert.deepEqual(small, [], `${name} has small touch targets`);
  if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true });
}
async function weight(path, context) {
  const p = await context.newPage();
  const cdp = await context.newCDPSession(p);
  let bytes = 0;
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  cdp.on("Network.loadingFinished", (e) => (bytes += e.encodedDataLength));
  await p.goto(base + path, { waitUntil: "networkidle" });
  await p.close();
  console.log(`${(bytes / 1000).toFixed(0).padStart(4)} KB  ${path.replace(/[0-9a-f-]{36}/, "<id>")}`);
  assert.ok(bytes < 200_000, `${path} is ${bytes} bytes`);
}
const daysAgo = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(Date.now() - n * 864e5);
/** A 3000 x 2200 photo, made in the browser. */
const photo = async (colour) =>
  Buffer.from(await page.evaluate(async (c) => {
    const k = Object.assign(document.createElement("canvas"), { width: 3000, height: 2200 });
    const g = k.getContext("2d");
    g.fillStyle = c; g.fillRect(0, 0, 3000, 2200); g.fillStyle = "#fff"; g.font = "300px sans-serif"; g.fillText("test photo", 700, 1200);
    return k.toDataURL("image/png").split(",")[1];
  }, colour), "base64");

try {
  await page.goto(base);
  await look("01-home");
  // The home page draft follows what is tapped, and the choices carry into the complaint.
  await page.click(".chips >> text=Raw or undercooked");
  await page.click(".chips >> text=Restaurant or stall");
  await page.waitForSelector(".draft >> text=the food was raw or undercooked");
  await page.click(".days >> text=30");
  await page.waitForSelector(".now >> text=Day 30 is the mark");
  await page.click("text=Continue with this draft");
  await page.waitForURL("**/start?**");
  await look("02-start");
  await page.check("[name=consent]");
  await page.click("text=Agree and start");
  await page.waitForURL("**/photos");
  const id = page.url().split("/")[4];

  const inputs = page.locator("input[type=file]");
  for (const [i, colour] of [[0, "#7a5230"], [1, "#666"], [2, "#2d5d7b"]]) {
    await inputs.nth(i).setInputFiles({ name: "a.png", mimeType: "image/png", buffer: await photo(colour) });
    await page.waitForFunction((n) => document.querySelectorAll(".thumbs img").length === n, i + 1);
  }
  await inputs.nth(3).setInputFiles({ name: "x.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not a photo") });
  await page.waitForSelector("text=could not open that photo");
  await look("03-photos");
  await page.click("main >> text=Continue");
  await page.waitForURL("**/what");

  assert.ok(await page.isChecked("[name=problems][value=undercooked]"), "home page choices must carry over");
  await page.uncheck("[name=problems][value=undercooked]");
  await page.uncheck("[name=problems][value=object]");

  // Submitting too early keeps what was typed and says what is missing.
  await page.fill("[name=product_name]", "Paneer roll");
  await page.click("text=Save and continue");
  await page.waitForSelector("text=Your answers are saved");
  assert.equal(await page.inputValue("[name=product_name]"), "Paneer roll");
  await page.fill("[name=incident_on]", daysAgo(14));
  await page.check("text=Something in the food");
  await page.fill("[name=narrative]", "I ordered a paneer roll for dinner. After two bites I saw an insect inside the filling.\nरोल के अंदर कीड़ा था।");
  await page.check("text=Yes, they did not reply");
  await look("04-what");
  await page.click("text=Save and continue");
  await page.waitForURL("**/where");
  assert.equal(await page.isVisible("[name=platform]"), false);
  await page.check("text=Through a delivery app");
  assert.equal(await page.isVisible("[name=platform]"), true);
  await page.fill("[name=biz_name]", "Example Rolls & Co");
  await page.fill("[name=platform]", "Example app");
  await page.fill("[name=biz_address]", "Shop 4, Example Road");
  await page.fill("[name=biz_city]", "Pune");
  await page.selectOption("[name=biz_state]", "Maharashtra");
  await page.fill("[name=bill_no]", "INV-0042");
  await page.fill("[name=amount_paise]", "249.50");
  await look("05-where");
  await page.click("text=Save and continue");
  await page.waitForURL("**/you");
  await page.fill("[name=name]", "Test Person");
  await page.fill("[name=phone]", "98765 43210");
  await page.check("text=My money back");
  await look("06-you");
  await page.click("text=Save and see your documents");
  await page.waitForURL(`**/case/${id}`);
  await look("07-ready");

  for (const doc of ["nch", "fssai"]) {
    await page.goto(`${base}/case/${id}/doc/${doc}`);
    if (doc === "nch") {
      await page.click("text=Copy the text");
      await page.waitForSelector("text=Copied");
      assert.match(await page.evaluate(() => navigator.clipboard.readText()), /ALLEGES THAT/);
    }
    await look(`08-${doc}`);
    await page.fill("[name=docket]", `TEST-${doc.toUpperCase()}-1`);
    await page.fill("[name=filed_on]", daysAgo(12));
    await page.click("text=Start tracking");
    await page.waitForURL(`**/case/${id}`);
  }
  await look("09-tracking");

  await page.click("text=Did they reply? >> nth=0");
  await page.waitForURL("**/outcome/*");
  const which = page.url().split("/").at(-1);
  assert.equal(await page.isVisible("[name=happened_on]"), false);
  await page.check("text=No reply yet");
  await page.click("main >> button:has-text('Save')");
  await page.waitForURL(`**/case/${id}`);
  await page.waitForSelector("text=no reply yet");

  await page.goto(`${base}/case/${id}/outcome/${which}`);
  await page.check("text=Someone replied");
  await page.check("text=The business");
  await page.fill("[name=happened_on]", daysAgo(3));
  await page.click("main >> button:has-text('Save')");
  await page.waitForSelector("text=Replied in 9 days");

  await page.goto(`${base}/case/${id}/outcome/${which}`);
  await page.check("text=It is over");
  await page.check("text=Yes, it was fixed");
  await page.check("text=Refund");
  await page.fill("[name=amount]", "249.50");
  await page.fill("[name=happened_on]", daysAgo(1));
  await look("10-outcome");
  await page.click("main >> button:has-text('Save')");
  await page.waitForSelector("text=Closed after 11 days");
  await look("11-result");

  await page.click("text=Draft affidavit");
  await page.waitForURL("**/affidavit");
  await page.check("text=Daughter of");
  await page.fill("[name=parent_name]", "Example Parent");
  await page.fill("[name=age]", "31");
  await page.fill("[name=address]", "12 Example Lane, Pune 411001");
  await look("12-affidavit-details");
  await page.click("text=Save and see your documents");
  await page.waitForURL("**/doc/affidavit");
  await look("13-affidavit");
  if (shots) await page.pdf({ path: `${shots}/affidavit.pdf`, preferCSSPageSize: true });
  const word = await ctx.request.get(`${base}/case/${id}/affidavit.docx`);
  assert.equal(word.status(), 200);
  if (shots) await (await import("node:fs/promises")).writeFile(`${shots}/affidavit.docx`, await word.body());

  // Another phone sees nothing until it opens the private link.
  const key = (await ctx.cookies()).find((k) => k.name === "arzi_keys").value;
  const img = await page.request.get(`${base}/case/${id}/photos`).then((r) => r.text()).then((t) => t.match(/\/case\/[^"]+\/evidence\/[0-9a-f-]{36}/)[0]);
  const other = await browser.newContext(phone);
  for (const path of [`/case/${id}`, `/case/${id}/doc/nch`, `/case/${id}/affidavit.docx`, img])
    assert.equal((await other.request.get(base + path)).status(), 404, `${path} must be closed to others`);
  assert.equal((await other.request.post(`${base}/case/${id}/evidence?kind=food`, { data: "x", headers: { origin: base } })).status(), 404);
  assert.equal((await ctx.request.post(`${base}/case/${id}/evidence?kind=food`, { data: "x", headers: { origin: "https://evil.example" } })).status(), 403);
  assert.equal((await ctx.request.post(`${base}/case/${id}/evidence?kind=food`, { data: "<svg/>", headers: { origin: base } })).status(), 415);
  const p2 = await other.newPage();
  await p2.goto(`${base}/k/${key}`);
  assert.equal(p2.url(), `${base}/case/${id}`);
  await p2.goto(`${base}/k/${randomBytes(24).toString("base64url")}`);
  await p2.waitForSelector("text=That link does not open a complaint");

  if (process.env.DATABASE_URL) {
    const db = new pg.Client(process.env.DATABASE_URL);
    await db.connect();
    const { rows } = await db.query("select o.* from outcome_records o join filings f on f.id = filing_id where case_id = $1 and o.authority = $2", [id, which]);
    const { status, days_to_first_reply, days_to_result, recovered_paise, confirmed_silent_days } = rows[0];
    assert.deepEqual({ status, days_to_first_reply, days_to_result, recovered_paise, confirmed_silent_days },
      { status: "closed", days_to_first_reply: 9, days_to_result: 11, recovered_paise: 24950, confirmed_silent_days: 12 });
    await db.end();
  }

  const fresh = await browser.newContext(phone);
  for (const path of ["/", "/guides", "/guides/fssai-complaint", "/start", "/my", "/privacy"]) await weight(path, fresh);
  for (const path of [`/case/${id}`, `/case/${id}/what`, `/case/${id}/doc/nch`]) await weight(path, ctx);

  await page.goto(`${base}/case/${id}`);
  await page.click("text=Delete this complaint");
  await page.check("[name=sure]");
  await page.click("button:has-text('Delete')");
  await page.waitForSelector("text=were deleted");
  assert.equal((await ctx.request.get(base + img)).status(), 404);
  assert.deepEqual(problems, []);
  console.log("ok");
} finally {
  await browser.close();
}
