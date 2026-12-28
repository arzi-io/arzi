import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Guide pages. General information only: say what an office or a law says, link it under `sources`, and never tell a
 * reader what they should do in law or what result to expect. Change `updated` only when the facts were checked again.
 */
export type Guide = {
  slug: string;
  title: string;
  teaser: string;
  description: string;
  updated: string;
  short: ReactNode;
  body: ReactNode;
  sources: [string, string][];
};

const NCH_ABOUT: [string, string] = ["National Consumer Helpline: about", "https://consumerhelpline.gov.in/public/about"];
const NCH_CONTACT: [string, string] = ["National Consumer Helpline: contact", "https://consumerhelpline.gov.in/public/contact"];
const FSC: [string, string] = ["FSSAI: Food Safety Connect", "https://foscos.fssai.gov.in/consumergrievance/"];
const QR: [string, string] = [
  "FSSAI press release on the app and QR code, 1 August 2025",
  "https://fssai.gov.in/upload/uploadfiles/files/Press%20Release_Food%20Safety%20Connect%20App%20QR%20Code.pdf",
];
const BILL_NO: [string, string] = [
  "FSSAI order on licence numbers on bills",
  "https://fssai.gov.in/upload/advisories/2021/10/6156936ac80bbOrder_License_Number_Print_01_10_2021.pdf",
];
const CPA_FAQ: [string, string] = [
  "Department of Consumer Affairs: questions on the Consumer Protection Act, 2019",
  "https://consumeraffairs.gov.in/public/upload/admin/cmsfiles/whatsnews/New_Consumer_Protection_Act,_2019_-_FAQ_whatsnews.pdf",
];
const PIB_ACT: [string, string] = [
  "Government press release on the Act and the e-commerce rules",
  "https://www.pib.gov.in/PressReleasePage.aspx?PRID=1639925",
];

export const GUIDES: Guide[] = [
  {
    slug: "fssai-complaint",
    title: "How to complain to FSSAI about food",
    teaser: "Online, step by step, and what to keep ready",
    description:
      "How to register a food safety complaint with FSSAI online through Food Safety Connect: what to keep ready, where the licence number is, and what happens after you submit.",
    updated: "2026-12-28",
    short: (
      <p>
        FSSAI takes consumer complaints through <a href="https://foscos.fssai.gov.in/consumergrievance/">Food Safety Connect</a>, on
        the web or in its app. Its toll free number is <a href="tel:1800112100">1800112100</a>. You sign in with an OTP,
        find the business, describe the problem and attach photos.
      </p>
    ),
    body: (
      <>
        <h2>What FSSAI looks at</h2>
        <p>
          FSSAI is the food safety regulator. Its app takes complaints about food safety and hygiene, and reports of
          misleading claims on food products. FSSAI says they go to the authority responsible for that area.
        </p>
        <p>
          If you mainly want your money back, that is a matter between you and the business. The{" "}
          <Link prefetch={false} href="/guides/national-consumer-helpline-1915">National Consumer Helpline</Link> takes those, and you can
          use both.
        </p>
        <h2>Keep these ready</h2>
        <ul>
          <li>Clear photos of the food, close up and from a little further back.</li>
          <li>The packet, if there is one: product name, batch or lot number, and dates.</li>
          <li>The bill or the app order.</li>
          <li>The name and full address of the outlet or maker.</li>
          <li>The 14 digit FSSAI licence or registration number, if you can find it.</li>
        </ul>
        <h2>Where to find the FSSAI number</h2>
        <p>
          On packed food it is printed on the label, near the FSSAI logo. FSSAI has also ordered food businesses to print
          it on bills and cash memos, enforced from 1 January 2022. In 2025 it asked restaurants, dhabas and cafes to
          display their certificate, with the app&apos;s QR code, where customers can see it: the entrance, the billing counter or the
          seating area.
        </p>
        <h2>How to submit the complaint</h2>
        <ol>
          <li>Open Food Safety Connect and sign in with your phone number or email and the OTP.</li>
          <li>Choose Register New Complaint and find the business.</li>
          <li>Describe what happened: date, place, item, and what you saw.</li>
          <li>Attach your photos and the bill.</li>
          <li>Submit, and write down the complaint number.</li>
        </ol>
        <h2>How long does FSSAI take?</h2>
        <p>
          We did not find a time limit published by FSSAI for consumer complaints, so we do not quote one. Note the date
          you submitted and the number. Both matter if you follow up.
        </p>
      </>
    ),
    sources: [FSC, QR, BILL_NO],
  },
  {
    slug: "national-consumer-helpline-1915",
    title: "How to complain on 1915, the National Consumer Helpline",
    teaser: "Phone, WhatsApp or website, and the 30 day mark",
    description:
      "How to file a food grievance with the National Consumer Helpline: call 1915, WhatsApp 8800001915 or use the website. Hours, languages, docket number and how long it takes.",
    updated: "2026-12-28",
    short: (
      <p>
        Call <a href="tel:1915">1915</a>, toll free, 8 am to 8 pm every day except national holidays. You can also message{" "}
        <a href="https://wa.me/918800001915">8800001915</a> on WhatsApp, or register on{" "}
        <a href="https://consumerhelpline.gov.in/public/">consumerhelpline.gov.in</a>. The helpline says a grievance may
        take up to a maximum of 30 days.
      </p>
    ),
    body: (
      <>
        <h2>Ways to reach the helpline</h2>
        <div className="wrap">
          <table>
            <thead>
              <tr><th scope="col">Way</th><th scope="col">Details</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Phone</th><td>1915 or 1800114000, 8 am to 8 pm except national holidays</td></tr>
              <tr><th scope="row">WhatsApp, SMS</th><td>8800001915</td></tr>
              <tr><th scope="row">Website</th><td>consumerhelpline.gov.in, after signing up once</td></tr>
              <tr><th scope="row">Apps</th><td>NCH app or UMANG</td></tr>
            </tbody>
          </table>
        </div>
        <p>The government says the helpline takes grievances in 17 languages.</p>
        <h2>How to file on the website</h2>
        <ol>
          <li>Sign up once and confirm your email.</li>
          <li>Log in and start a new grievance.</li>
          <li>Name the business, say what happened and what you are asking for.</li>
          <li>Attach the bill and photos.</li>
          <li>Submit, and save the docket number.</li>
        </ol>
        <h2>What to write</h2>
        <p>
          Short and specific works for the person reading it. Give the date, the item, the amount, the bill or order number, what was wrong, what the
          business said, and what you want. Our <Link prefetch={false} href="/guides/food-complaint-letter">sample food complaint</Link>{" "}
          shows one way to set it out.
        </p>
        <h2>What the helpline can and cannot do</h2>
        <p>
          The helpline works before any court case: it takes your grievance up with the business. It is not a court. Its website says a
          person who is not satisfied can go to a consumer commission.
        </p>
        <p>
          For a sense of scale, the government reported refunds of ₹45 crore across 67,265 grievances in 31 sectors
          between 25 April and 26 December 2025. That is a total for all kinds of purchases. It says nothing about any one complaint.
        </p>
        <h2>After you submit</h2>
        <p>
          Keep the docket number and the date. Write down each reply and when it came, and also when nothing came. That
          record is what you will need if you take the matter further.
        </p>
      </>
    ),
    sources: [
      NCH_ABOUT,
      NCH_CONTACT,
      ["Government press release on helpline refunds, 27 December 2025", "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2209070"],
    ],
  },
  {
    slug: "insect-or-hair-in-food",
    title: "Found an insect, hair or plastic in your food?",
    teaser: "What to keep, what to photograph, where to complain",
    description:
      "Found an insect, hair, plastic or metal in food from a restaurant, packet or delivery? What to keep as evidence, which photos help, and where to complain in India.",
    updated: "2026-12-28",
    short: (
      <p>
        Stop eating and keep the food. Photograph it where it is, with the bill or packet in the same frame. Tell the
        business in writing. Then you can complain to FSSAI about the food, and to the National Consumer Helpline about
        your money.
      </p>
    ),
    body: (
      <>
        <h2>The first ten minutes</h2>
        <ol>
          <li>Do not throw it away, and do not pull the object out before you photograph it.</li>
          <li>Take one close photo and one that shows the whole plate or packet.</li>
          <li>Take one with the bill or the order screen beside the food.</li>
          <li>Seal the food and the object in a clean bag or box, write the date on it and put it in the fridge or freezer.</li>
          <li>Keep the packet. The batch number and the FSSAI number are on it.</li>
        </ol>
        <p className="note">
          If someone feels unwell, see a doctor first and keep the papers. In an emergency call <a href="tel:112">112</a>.
        </p>
        <h2>Tell the business in writing</h2>
        <p>
          In a restaurant, tell the manager, then send a message or email too so that there is a record with a date. For a
          delivery, use the help section in the app and take a screenshot of what they answer.
        </p>
        <h2>Which office for which problem</h2>
        <div className="wrap">
          <table>
            <thead>
              <tr><th scope="col">You want</th><th scope="col">Where it goes</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Someone to look into the kitchen or factory</th><td><Link prefetch={false} href="/guides/fssai-complaint">FSSAI</Link></td></tr>
              <tr><th scope="row">A refund, replacement or written reply</th><td><Link prefetch={false} href="/guides/national-consumer-helpline-1915">National Consumer Helpline, 1915</Link></td></tr>
            </tbody>
          </table>
        </div>
        <p>Many people send both. The facts stay the same and the request changes.</p>
        <h2>Describe it, do not diagnose it</h2>
        <p>
          Write what you saw: &ldquo;I saw a dark insect about 1 cm long inside the filling.&rdquo; How it got there is
          for others to find out. A plain description is easier to check, and harder to argue with, than a conclusion.
        </p>
      </>
    ),
    sources: [FSC, QR, NCH_ABOUT],
  },
  {
    slug: "swiggy-zomato-food-complaint",
    title: "Bad food from Swiggy, Zomato or another app: how to complain",
    teaser: "The app, the restaurant, and where to go next",
    description:
      "Spoiled, wrong or unsafe food from a delivery app such as Swiggy or Zomato? How to complain in the app, what the e-commerce rules say about replies, and where to go next.",
    updated: "2026-12-28",
    short: (
      <p>
        Report it in the app and screenshot the answer. Under India&apos;s e-commerce rules a platform has to acknowledge a
        consumer complaint within 48 hours and redress it within one month. If you are not satisfied, the National
        Consumer Helpline (1915) and FSSAI both take complaints.
      </p>
    ),
    body: (
      <>
        <h2>Save the proof first</h2>
        <ul>
          <li>The order page: order number, restaurant name, items, amount and time.</li>
          <li>The food as it arrived, with the packaging and any seal.</li>
          <li>The restaurant&apos;s address and FSSAI number, usually shown on its page in the app.</li>
          <li>The whole help chat, including the time of each message.</li>
        </ul>
        <h2>Complain in the app</h2>
        <p>
          Open the order, go to help, and describe the problem in one message with photos. If you are offered part of the
          amount or a coupon, screenshot the offer before you answer it. Chats can disappear from the app later.
        </p>
        <h2>Write to the grievance officer</h2>
        <p>
          The platform&apos;s website or app names a grievance officer. A written complaint there starts a dated record. A government press release
          describes the rule this way: platforms have to acknowledge a complaint within forty-eight hours and redress it
          within one month of receiving it.
        </p>
        <h2>If that goes nowhere</h2>
        <ul>
          <li>
            <Link prefetch={false} href="/guides/national-consumer-helpline-1915">National Consumer Helpline</Link>: for the refund or
            reply. You can name the platform, the restaurant or both.
          </li>
          <li>
            <Link prefetch={false} href="/guides/fssai-complaint">FSSAI</Link>: for unsafe or unhygienic food. This is about the place
            that made it.
          </li>
        </ul>
        <p className="hint">
          Swiggy and Zomato are named because people search for them. Arzi is independent of both, and this page does not
          say anything about how either one treats complaints.
        </p>
      </>
    ),
    sources: [PIB_ACT, NCH_ABOUT, FSC],
  },
  {
    slug: "food-complaint-letter",
    title: "Food complaint letter: a sample you can copy",
    teaser: "For a restaurant, shop or food company",
    description:
      "A sample food complaint letter or email for a restaurant, shop or food company in India, with the details to include and the ones to leave out. Free to copy.",
    updated: "2026-12-28",
    short: (
      <p>
        A useful food complaint fits on one page: when, where, what you bought, what you saw, what you are asking for, and
        what is attached. Copy the sample below and change the parts in brackets.
      </p>
    ),
    body: (
      <>
        <h2>Sample letter or email</h2>
        <div className="paper">
          <p>Subject: Complaint about [item], bill [number], [date]</p>
          <p>To the manager, [business name and address]</p>
          <p>
            On [date] at about [time] I bought [item] from you for ₹[amount]. The bill or order number is [number].
          </p>
          <p>My complaint is that [what you saw, in one or two sentences].</p>
          <p>I told [name or role] on [date]. The answer was [answer, or &ldquo;I have not had one&rdquo;].</p>
          <p>I am asking for [a refund of ₹amount / a replacement / a written reply].</p>
          <p>I have attached photos of the food and a copy of the bill. I have kept the food and the packet.</p>
          <p>Please reply in writing to [phone or email].</p>
          <p>[Your name]</p>
        </div>
        <h2>What makes it easy to act on</h2>
        <ul>
          <li><strong>One incident.</strong> If it happened twice, give both dates in order.</li>
          <li><strong>Numbers.</strong> Bill, batch and FSSAI licence numbers let someone find the record.</li>
          <li><strong>What you saw.</strong> Say &ldquo;it smelled sour&rdquo; and leave the cause to whoever checks.</li>
          <li><strong>One clear request.</strong> A reader should know what a good answer looks like.</li>
        </ul>
        <h2>What to leave out</h2>
        <ul>
          <li>Threats and insults. They give people a reason to stop reading.</li>
          <li>Guesses about other customers or about what the owner knew.</li>
          <li>Your bank, card or Aadhaar details. A complaint about food does not need them.</li>
        </ul>
        <h2>Rather not type it out?</h2>
        <p>
          <Link prefetch={false} href="/start">Arzi asks a few questions</Link> and writes versions for the{" "}
          <Link prefetch={false} href="/guides/national-consumer-helpline-1915">National Consumer Helpline</Link> and{" "}
          <Link prefetch={false} href="/guides/fssai-complaint">FSSAI</Link>, with every claim set out as your allegation.
        </p>
      </>
    ),
    sources: [],
  },
  {
    slug: "expired-food-complaint",
    title: "Sold expired food? How to complain",
    teaser: "Dates, batch number, and the bill that ties it together",
    description:
      "Bought packed food past its date from a shop, supermarket or quick delivery app? Which photos show it, what the batch number is for, and where to complain in India.",
    updated: "2026-12-28",
    short: (
      <p>
        Two things together tell the story: the date on the packet, and a bill showing you bought it after that date.
        Photograph both. FSSAI takes complaints about the food, and the National Consumer Helpline takes the refund side.
      </p>
    ),
    body: (
      <>
        <h2>Photos worth taking</h2>
        <ol>
          <li>The date panel on the packet, sharp enough to read.</li>
          <li>The batch or lot number. It says which production run the packet came from.</li>
          <li>The front of the packet, with the product name and weight.</li>
          <li>The bill, with its date and the same item on it.</li>
          <li>The shelf, if other packets there have the same date.</li>
        </ol>
        <h2>Read the date as it is printed</h2>
        <p>
          Packets use different words, such as &ldquo;expiry&rdquo;, &ldquo;use by&rdquo; and &ldquo;best before&rdquo;.
          Some print only a packing date and a number of months. In your complaint, copy the words exactly as they appear and
          let the office read them.
        </p>
        <h2>Shop, maker or app?</h2>
        <p>
          Name the shop that sold it to you, and the maker shown on the label. If it came through a delivery app, add the
          app and the order number. The <Link prefetch={false} href="/guides/swiggy-zomato-food-complaint">delivery app guide</Link> covers
          what to do there.
        </p>
        <h2>Where to send it</h2>
        <ul>
          <li><Link prefetch={false} href="/guides/fssai-complaint">FSSAI</Link>, with the licence number from the packet and the shop&apos;s address.</li>
          <li><Link prefetch={false} href="/guides/national-consumer-helpline-1915">National Consumer Helpline, 1915</Link>, if you are asking for a refund or a reply.</li>
        </ul>
        <p>Keep the packet closed, or as it was when you noticed, until the complaint is finished.</p>
      </>
    ),
    sources: [FSC, QR, NCH_ABOUT],
  },
  {
    slug: "consumer-complaint-affidavit",
    title: "Affidavit for a consumer complaint: what it is",
    teaser: "The papers, the notary, the fee and the time limit",
    description:
      "What an affidavit is in a consumer commission complaint in India, which documents e-Jagriti lists, the filing fee up to ₹5 lakh, and the two year limit. General information.",
    updated: "2026-12-28",
    short: (
      <p>
        An affidavit is a written statement you swear to be true before a notary or other authorised person. e-Jagriti,
        the government&apos;s portal for consumer commissions, lists the complaint with a notarised affidavit among the
        documents for filing.
      </p>
    ),
    body: (
      <>
        <h2>When it comes up</h2>
        <p>
          You do not need one for the <Link prefetch={false} href="/guides/national-consumer-helpline-1915">National Consumer Helpline</Link>{" "}
          or <Link prefetch={false} href="/guides/fssai-complaint">FSSAI</Link>. It comes up if you file a case in a consumer commission.
        </p>
        <h2>The documents e-Jagriti lists</h2>
        <ul>
          <li><strong>Index:</strong> a list of everything in the file, with page numbers.</li>
          <li><strong>Proforma</strong> for filing the consumer complaint.</li>
          <li><strong>Synopsis</strong> with a list of dates and events.</li>
          <li><strong>Memo of parties:</strong> the names and addresses of both sides.</li>
          <li><strong>The complaint</strong>, with a notarised affidavit.</li>
          <li><strong>Annexures:</strong> your bill, photos and messages.</li>
          <li><strong>Vakalatnama:</strong> the paper that authorises an advocate to act for you.</li>
        </ul>
        <h2>Fee, time limit and lawyer</h2>
        <p>The Department of Consumer Affairs says, in its questions and answers on the Consumer Protection Act, 2019:</p>
        <ul>
          <li>There is no fee where the value paid is up to ₹5 lakh.</li>
          <li>A complaint is to be filed within two years from the date the cause of action arose.</li>
          <li>An advocate is not required. A person can present the case themselves or through a representative.</li>
        </ul>
        <h2>What an affidavit usually contains</h2>
        <ol>
          <li>Who you are: name, age, a parent&apos;s or spouse&apos;s name, and address.</li>
          <li>The facts in numbered paragraphs, in date order.</li>
          <li>The documents you attach.</li>
          <li>A verification: what you state from your own knowledge.</li>
          <li>Your signature, made in front of the notary.</li>
        </ol>
        <p>
          Sign only what you know to be true. Commissions differ in the format and stamp paper they accept, so ask the
          commission or the notary before you print.
        </p>
        <p className="note">
          This is general information. A lawyer or your District Legal Services Authority can advise you on your own case.
        </p>
      </>
    ),
    sources: [
      ["e-Jagriti: documents for filing a consumer complaint", "https://e-jagriti.gov.in/static/media/CC_Flow.ff32ae9d2008d2eb0fc2.pdf"],
      CPA_FAQ,
      PIB_ACT,
    ],
  },
];
