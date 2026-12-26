import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-3xl">Page not found</h1>
      <p className="mt-3">That page is not in Cooking with Care.</p>
      <Link href="/" className="btn btn-primary mt-5">
        Back to the dashboard
      </Link>
    </main>
  );
}
