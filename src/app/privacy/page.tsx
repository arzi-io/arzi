import type { Metadata } from "next";

export const metadata: Metadata = { title: "Your data" };
export const dynamic = "force-dynamic"; // reads CONTACT_EMAIL at request time

export default function Privacy() {
  const contact = process.env.CONTACT_EMAIL;
  return (
    <>
      <h1>Your data</h1>
      <h2>What we keep, and why</h2>
      <p>
        Your answers, photos and contact details, so that we can write your complaint and affidavit. The dates and results
        you record, so that we can tell you what comes next.
      </p>
      <h2>Who can see it</h2>
      <p>
        Your photos are in private storage and open only from a phone that has your private link. We do not send your
        complaint to anyone. Anyone you give your private link to can see and change the complaint, so keep it to yourself.
      </p>
      <h2>What we count</h2>
      <p>
        We count how businesses and authorities respond: the business, the place, the kind of problem, the dates and the
        result. These counts leave out your name, contact details, photos and words.
      </p>
      <h2>Photos</h2>
      <p>
        Your phone makes a smaller copy before sending, and that copy does not carry the location saved inside the
        original. Keep the original photos on your phone in case someone asks for them.
      </p>
      <h2>Deleting</h2>
      <p>
        Open your complaint and choose Delete. Your answers, photos and results are removed from our database and storage
        straight away, including from our counts. Unfinished complaints are removed after 14 days.
      </p>
      <h2>Cookies</h2>
      <p>One, which remembers your complaints on this phone. No advertising and no tracking.</p>
      {contact && (
        <>
          <h2>Contact</h2>
          <p>
            Questions or requests about your data: <a href={`mailto:${contact}`}>{contact}</a>
          </p>
        </>
      )}
    </>
  );
}
