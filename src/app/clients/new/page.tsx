import { ClientForm } from "@/components/ClientForm";
import { StaffShell } from "@/components/StaffShell";

export default function NewClientPage() {
  return (
    <StaffShell>
      <h1 className="mb-4 text-3xl">Add a client</h1>
      <ClientForm />
    </StaffShell>
  );
}
