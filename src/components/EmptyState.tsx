import Link from "next/link";

export function EmptyState({
  title,
  text,
  href = "/clients/new",
  action = "+ Add Client",
}: {
  title: string;
  text: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="card mt-4 p-6">
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 max-w-2xl text-[var(--muted)]">{text}</p>
      <Link href={href} className="btn btn-primary mt-4">
        {action}
      </Link>
    </div>
  );
}
