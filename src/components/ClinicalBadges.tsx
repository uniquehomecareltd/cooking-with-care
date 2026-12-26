import {
  ALLERGIES_UNVERIFIED_LABEL,
  IDDSI_UNVERIFIED_LABEL,
  allergyStatusLabel,
  isIddsiUnverified,
  needsAllergyVerificationBadge,
} from "@/lib/clinical";
import type { ClientProfile } from "@/lib/types";

export function ClinicalBadges({
  client,
}: {
  client: Pick<ClientProfile, "iddsiFood" | "iddsiFluid" | "allergies" | "allergiesVerified">;
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {isIddsiUnverified(client) && <span className="chip chip-amber">{IDDSI_UNVERIFIED_LABEL}</span>}
      {needsAllergyVerificationBadge(client) && client.allergies.length === 0 && (
        <span className="chip chip-amber">{ALLERGIES_UNVERIFIED_LABEL}</span>
      )}
      {needsAllergyVerificationBadge(client) && client.allergies.length > 0 && (
        <span className="chip chip-amber">{ALLERGIES_UNVERIFIED_LABEL}</span>
      )}
      {!needsAllergyVerificationBadge(client) && client.allergies.length === 0 && (
        <span className="chip">{allergyStatusLabel(client)}</span>
      )}
      {client.allergies.map((allergy) => (
        <span key={allergy} className="chip chip-warn">
          {allergy}
        </span>
      ))}
    </div>
  );
}
