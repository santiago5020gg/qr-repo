import Link from "next/link";

import { getBrandTheme } from "@/lib/brandTheme";
import type { Locale } from "@/lib/i18n";

export function QuickActions({
  locale,
  primaryColor,
}: {
  locale: Locale;
  primaryColor: string;
}) {
  const theme = getBrandTheme(primaryColor);
  const labels = locale === "es"
    ? {
        qr: "Ver mi QR de registro",
        scan: "Escanear QR de cliente",
        title: "Acciones rapidas",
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
        <Link
          className="rounded-2xl px-5 py-4 font-bold text-white shadow-lg shadow-slate-900/10 transition hover:opacity-90"
          href="/panel/escanear"
          style={{ backgroundColor: theme.brandColor }}
        >
          {labels.scan}
        </Link>
        <Link
          className="rounded-2xl border bg-white/85 px-5 py-4 font-bold text-slate-950 transition hover:border-slate-500"
          href="/panel/mi-qr"
          style={{ borderColor: theme.brandColorBorder }}
        >
          {labels.qr}
        </Link>
      </div>
    </section>
  );
}
