import { ScannerContainer } from "@/containers/scanner/ScannerContainer";

export default function ScannerPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <ScannerContainer />
      </div>
    </main>
  );
}
