import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";

export type DigitalStampCardProps = {
  activity: Array<{
    id: string;
    occurredAt: string;
    type: "STAMP_ADDED" | "STAMP_REMOVED" | "REWARD_DELIVERED";
  }>;
  businessName: string;
  currentStamps: number;
  locale: "es" | "en";
  logoUrl?: string | null;
  primaryColor: string;
  qrValue: string;
  requiredStamps: number;
  rewardText: string;
};

export function DigitalStampCard(props: DigitalStampCardProps) {
  const spanish = props.locale === "es";
  return (
    <section className="mx-auto max-w-md rounded-3xl bg-white p-6 shadow-xl">
      <header className="text-center">
        {props.logoUrl ? <Image alt="" className="mx-auto h-16 w-16 rounded-full object-cover" height={64} src={props.logoUrl} unoptimized width={64} /> : null}
        <h1 className="mt-3 text-2xl font-black">{props.businessName}</h1>
        <p className="mt-2 font-bold" style={{ color: props.primaryColor }}>{props.rewardText}</p>
        <p className="mt-1 text-sm text-slate-600">{props.currentStamps} {spanish ? "de" : "of"} {props.requiredStamps} {spanish ? "sellos" : "stamps"}</p>
      </header>
      <div className="mt-6 grid grid-cols-4 gap-3">
        {Array.from({ length: props.requiredStamps }, (_, index) => {
          const earned = index < props.currentStamps;
          return <span aria-label={earned ? (spanish ? "Sello obtenido" : "Earned stamp") : (spanish ? "Sello pendiente" : "Pending stamp")} className="aspect-square rounded-full border-2" key={index} style={{ background: earned ? props.primaryColor : "transparent", borderColor: props.primaryColor }} />;
        })}
      </div>
      <div className="mt-7 grid justify-items-center gap-3 rounded-2xl bg-slate-50 p-5">
        <h2 className="font-bold">{spanish ? "Tu QR personal" : "Your personal QR"}</h2>
        <QRCodeSVG
          imageSettings={props.logoUrl ? { excavate: true, height: 32, src: props.logoUrl, width: 32 } : undefined}
          level="H"
          size={180}
          value={props.qrValue}
        />
        <p className="break-all text-center text-xs text-slate-500">{props.qrValue}</p>
      </div>
      <div className="mt-7">
        <h2 className="font-bold">{spanish ? "Actividad" : "Activity"}</h2>
        {props.activity.length ? (
          <ul className="mt-3 grid gap-2 text-sm">
            {props.activity.map((item) => <li key={item.id}>{item.type} · {new Date(item.occurredAt).toLocaleDateString(props.locale)}</li>)}
          </ul>
        ) : <p className="mt-2 text-sm text-slate-500">{spanish ? "Aún no tienes actividad." : "You do not have activity yet."}</p>}
      </div>
    </section>
  );
}
