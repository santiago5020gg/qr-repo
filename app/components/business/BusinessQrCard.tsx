import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";

import { normalizeBrandColor } from "@/lib/brandTheme";

type BusinessQrCardProps = {
  businessName: string;
  downloadUrl?: string;
  logoUrl?: string | null;
  primaryColor: string;
  qrValue: string;
};

export function BusinessQrCard({
  businessName,
  downloadUrl,
  logoUrl,
  primaryColor,
  qrValue,
}: BusinessQrCardProps) {
  const qrColor = normalizeBrandColor(primaryColor);

  return (
    <section className="rounded-3xl bg-white p-6 text-center shadow-xl">
      {logoUrl ? (
        <Image
          alt=""
          className="mx-auto h-16 w-16 rounded-full object-cover"
          height={64}
          src={logoUrl}
          unoptimized
          width={64}
        />
      ) : null}
      <h1 className="mt-3 text-2xl font-black">{businessName}</h1>
      <p className="mt-2 text-sm text-slate-600">Comparte este QR para registrar clientes.</p>
      <div className="mx-auto mt-6 w-fit rounded-2xl border border-slate-200 bg-white p-4">
        <QRCodeSVG
          fgColor={qrColor}
          imageSettings={logoUrl ? { excavate: true, height: 40, src: logoUrl, width: 40 } : undefined}
          level="H"
          size={240}
          value={qrValue}
        />
      </div>
      <p className="mx-auto mt-4 max-w-md break-all text-xs text-slate-500">{qrValue}</p>
      <a
        className="mt-6 inline-flex rounded-xl px-5 py-3 font-bold text-white"
        download={`${businessName}-registro-qr.png`}
        href={downloadUrl}
        style={{ backgroundColor: qrColor }}
      >
        Descargar QR PNG
      </a>
    </section>
  );
}
