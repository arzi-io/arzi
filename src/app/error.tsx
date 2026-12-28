"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <h1>Something went wrong</h1>
      <p>What you saved earlier is safe. Check your network and try again.</p>
      <button className="btn" onClick={reset}>Try again</button>
    </>
  );
}
