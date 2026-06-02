import Link from "next/link";

import type { Locale } from "@/lib/i18n";

export function QuickActions({ locale }: { locale: Locale }) {
  const labels = locale === "es"
    ? {
        qr: "Ver mi QR de registro",
        scan: "Escanear QR de cliente",
        title: "Acciones rápidas",
      }
    : {
        qr: "View my registration QR",
        scan: "Scan customer QR",
        title: "Quick actions",
      };

  return (
    <section>
      <h2 className="text-lg font-bold text-slate-950">{labels.title}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Link className="rounded-2xl bg-slate-950 px-5 py-4 font-semibold text-white" href="/panel/escanear">
          {labels.scan}
        </Link>
        <Link className="rounded-2xl border border-slate-300 bg-white px-5 py-4 font-semibold text-slate-950" href="/panel/mi-qr">
          {labels.qr}
        </Link>
      </div>
    </section>
  );
}
