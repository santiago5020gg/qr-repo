import { ScannerContainer } from "@/containers/scanner/ScannerContainer";
import { OwnerShellContainer } from "@/containers/layout/OwnerShellContainer";

export default function ScannerPage() {
  return (
    <OwnerShellContainer>
      <div className="mx-auto max-w-3xl"><ScannerContainer /></div>
    </OwnerShellContainer>
  );
}
