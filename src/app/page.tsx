import type { Metadata } from "next";
import Link from "next/link";
import { DayWalk, TryIt } from "@/components/try";
import { JsonLd } from "@/components/ui";
import { PROBLEMS, RELIEFS } from "@/lib/domain";
import { GUIDES } from "@/lib/guides";
import { SITE } from "@/lib/site";
import { NCH_DAYS } from "@/lib/timeline";

export const metadata: Metadata = {
  title: { absolute: "Food complaint in India: write it free, track the reply | Arzi" },
  description:
    "Bad food from a restaurant, shop or delivery app? Write a food complaint for FSSAI and the National Consumer Helpline (1915) in minutes, then track the reply. Free, no account.",
};

const VIA = {
  outlet: { label: "Restaurant or stall", says: "at a restaurant or stall" },
  delivery: { label: "Delivery app", says: "through a delivery app" },
  packaged: { label: "Packed, from a shop", says: "in a packet from a shop" },
};

const STAGES = [
  { from: 0, title: "You submit it", text: "You paste the complaint on the official website, attach your photos, and bring the docket number back to Arzi." },
  { from: 1, title: "The count is running", text: "Arzi shows how many days have passed since you submitted." },
  { from: 7, title: "Did anyone reply?", text: "Open Arzi and it asks. Your answer goes on the record with its date, even when the answer is no." },
  { from: 15, title: "Still quiet?", text: "Arzi asks again. No reply is worth recording too: it shows how long the business stayed silent." },
  { from: NCH_DAYS, title: "Day 30 is the mark", text: "The National Consumer Helpline says a grievance may take up to a maximum of 30 days." },
  { from: NCH_DAYS + 1, title: "Past 30 days", text: "Arzi shows what exists beyond the helpline, and prepares a draft affidavit in case you choose a consumer commission." },
];

export default function Home() {
  return (
    <div className="home">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": `${SITE}/#org`, name: "Arzi", url: `${SITE}/`, logo: `${SITE}/icon-512.png` },
            { "@type": "WebSite", "@id": `${SITE}/#site`, name: "Arzi", alternateName: "अर्ज़ी", url: `${SITE}/`, inLanguage: "en-IN", publisher: { "@id": `${SITE}/#org` } },
          ],
        }}
      />
      <section className="hero">
        <div>
          <h1>Got bad food? Put it in writing.</h1>
          <p className="lead">
            A hair in the biryani. Milk past its date. A delivery that made someone ill. Arzi turns what happened into a
            proper food complaint, shows you where to send it, and keeps count until someone answers.
          </p>
          <p>
            <Link href="/start" className="btn">Start a complaint</Link>
          </p>
          <p className="hint">Free. No account needed. Works for restaurants, shops and delivery apps across India.</p>
        </div>
        <TryIt problems={PROBLEMS} via={VIA} reliefs={RELIEFS} />
      </section>

      <div className="two">
        <section>
          <h2>What happens after you complain</h2>
          <p>Writing it is the easy part. Waiting is where most people lose track. Move along the days to see what Arzi does.</p>
          <DayWalk stages={STAGES} />
        </section>
        <section>
          <h2>One story, three documents</h2>
          <p>You tell it once. Arzi writes it three ways, because each office needs something different.</p>
          <dl className="gets">
            <dt>A grievance for the National Consumer Helpline</dt>
            <dd>About you and the business: your money back, a replacement or a written reply.</dd>
            <dt>A food safety complaint for FSSAI</dt>
            <dd>About the food: what was sold, where, and under which licence number.</dd>
            <dt>A draft affidavit</dt>
            <dd>For a notary, if you decide to go to a consumer commission later.</dd>
          </dl>
          <p>
            You submit each complaint yourself on the official website, because the login there should be only yours.
            Every claim is written as your allegation, in your words.
          </p>
        </section>
      </div>

      <div className="two">
        <section>
          <h2>Food complaint guides</h2>
          <ul className="list">
            {GUIDES.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} prefetch={false}>
                  <strong>{g.title}</strong>
                  <span>{g.teaser}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="faq">
          <h2>Common questions</h2>
          <details>
            <summary>Where do I complain about bad food in India?</summary>
            <p>
              There are two main places. The <Link href="/guides/national-consumer-helpline-1915" prefetch={false}>National Consumer Helpline</Link> takes
              up your problem with the business. <Link href="/guides/fssai-complaint" prefetch={false}>FSSAI</Link> passes food safety
              complaints to the authority for that area. You can use both.
            </p>
          </details>
          <details>
            <summary>Does Arzi send the complaint for me?</summary>
            <p>No. Arzi writes it and shows you where it goes. You submit it on the official website and bring the number back.</p>
          </details>
          <details>
            <summary>What if I do not have the bill?</summary>
            <p>
              You can still write the complaint. An app order screenshot, a UPI payment record or a photo of the outlet
              can show where and when you bought the food.
            </p>
          </details>
          <details>
            <summary>Will I get a refund?</summary>
            <p>Nobody can promise that. What Arzi does is keep your complaint, your evidence and the dates in one place.</p>
          </details>
          <details>
            <summary>Is Arzi a government website?</summary>
            <p>
              No. Arzi is independent. It is not part of FSSAI, the National Consumer Helpline or any business, and it is
              not a lawyer.
            </p>
          </details>
          <details>
            <summary>What does it cost?</summary>
            <p>Arzi is free. The National Consumer Helpline number, 1915, is toll free.</p>
          </details>
        </section>
      </div>

      <p className="note">
        If someone is unwell, see a doctor first. In an emergency call <a href="tel:112">112</a>. The complaint can wait.
      </p>
    </div>
  );
}
