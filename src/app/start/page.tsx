import type { Metadata } from "next";
import Link from "next/link";
import { startCase } from "../actions";
import { Submit } from "@/components/client";
import { isOpen } from "@/lib/open";

export const metadata: Metadata = {
  title: "Start a food complaint",
  description: "Write a food complaint for the National Consumer Helpline and FSSAI in about five minutes. What to keep ready, and what Arzi keeps. Free, no account.",
};

export default async function Start({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const e = q.e;
  if (!isOpen)
    return (
      <>
        <h1>Arzi is not open yet</h1>
        <p>You cannot start a complaint here yet. You can walk through a made-up one to see how it works.</p>
        <p>
          <a href="/walkthrough/index.html#photos" className="btn">See the example</a>
        </p>
        <p>
          If you need to complain now, call the National Consumer Helpline on <a href="tel:1915">1915</a> or FSSAI on{" "}
          <a href="tel:1800112100">1800112100</a>.
        </p>
      </>
    );
  return (
    <>
      <h1>Before you start</h1>
      <p>It takes about five minutes. Have these ready if you can:</p>
      <ul>
        <li>Photos of the food, and the packet if there is one</li>
        <li>The bill or the app order</li>
        <li>A photo of the outlet</li>
      </ul>
      <p>You can carry on without any of them.</p>

      <h2>What we keep</h2>
      <ul>
        <li>Your photos, your answers and your contact details, to write your documents.</li>
        <li>What happened after: whether they replied, how fast, and whether it was fixed.</li>
        <li>
          We count replies and results by business and place, without your name, contact details or words, to show how
          complaints are handled.
        </li>
        <li>An unfinished complaint is removed after 14 days. You can delete yours at any time.</li>
      </ul>
      <p>
        <Link href="/privacy">More about your data</Link>
      </p>

      <form action={startCase}>
        {["p", "v", "r"].map((k) => typeof q[k] === "string" && <input key={k} type="hidden" name={k} value={q[k]} />)}
        {e === "consent" && <p className="err" role="alert">Tick the box to continue.</p>}
        {e === "busy" && <p className="err" role="alert">Too many complaints were started from this network. Try again in an hour.</p>}
        <label className="tick">
          <input type="checkbox" name="consent" value="yes" required />
          <span>I am 18 or older, and I agree to Arzi keeping this information as described.</span>
        </label>
        <Submit>Agree and start</Submit>
      </form>
    </>
  );
}
