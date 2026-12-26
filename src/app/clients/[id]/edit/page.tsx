import { notFound } from "next/navigation";
import { ClientForm } from "@/components/ClientForm";
import { StaffShell } from "@/components/StaffShell";
import { getClient } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = await getClient(id);
  if (!client) notFound();
  return (
    <StaffShell>
      <h1 className="mb-4 text-3xl">Edit {client.displayName}</h1>
      <ClientForm client={client} />
    </StaffShell>
  );
}
