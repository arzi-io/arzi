import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>We could not open this page</h1>
      <p>If this is your complaint, open it from the private link you saved. That also works on a new phone.</p>
      <p>
        <Link href="/my" className="btn">My complaints</Link>
      </p>
    </>
  );
}
