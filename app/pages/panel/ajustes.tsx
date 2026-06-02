import { BusinessSettingsContainer } from "@/containers/business/BusinessSettingsContainer";
import { OwnerShellContainer } from "@/containers/layout/OwnerShellContainer";

export default function AjustesPage() {
  return (
    <OwnerShellContainer>
      <div className="mx-auto max-w-3xl"><BusinessSettingsContainer /></div>
    </OwnerShellContainer>
  );
}
