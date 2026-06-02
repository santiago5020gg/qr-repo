import { BusinessQrContainer } from "@/containers/business/BusinessQrContainer";
import { OwnerShellContainer } from "@/containers/layout/OwnerShellContainer";

export default function BusinessQrPage() {
  return (
    <OwnerShellContainer>
      <div className="mx-auto max-w-xl"><BusinessQrContainer /></div>
    </OwnerShellContainer>
  );
}
