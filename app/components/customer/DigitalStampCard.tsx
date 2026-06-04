import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";

export type DigitalStampCardProps = {
  activity: Array<{
    id: string;
    occurredAt: string;
    type: "STAMP_ADDED" | "STAMP_REMOVED" | "REWARD_DELIVERED";
  }>;
  activityPagination: {
    page: number;
    pageSize: 30;
    total: number;
    totalPages: number;
  };
  businessName: string;
  currentStamps: number;
  locale: "es" | "en";
  logoUrl?: string | null;
  onNextActivityPage?: () => void;
  onPreviousActivityPage?: () => void;
  primaryColor: string;
  qrValue: string;
  requiredStamps: number;
  rewardText: string;
};

const activityLabels = {
  REWARD_DELIVERED: "Recompensa dada",
  STAMP_ADDED: "Sello agregado",
  STAMP_REMOVED: "Sello quitado",
} satisfies Record<DigitalStampCardProps["activity"][number]["type"], string>;

function formatLocalDateTime(value: string) {
  const date = new Date(value);
  const pad = (part: number) => part.toString().padStart(2, "0");
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function DigitalStampCard(props: DigitalStampCardProps) {
  const spanish = props.locale === "es";
  const totalPages = Math.max(props.activityPagination.totalPages, 1);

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
        <h2 className="font-bold">{spanish ? "Actividad reciente" : "Recent activity"}</h2>
        {props.activity.length ? (
          <ul className="mt-3 grid gap-2 text-sm text-slate-600">
            {props.activity.map((item) => (
              <li key={item.id}>
                {formatLocalDateTime(item.occurredAt)} · {activityLabels[item.type]}
              </li>
            ))}
          </ul>
        ) : <p className="mt-2 text-sm text-slate-500">{spanish ? "Aún no tienes actividad." : "You do not have activity yet."}</p>}
        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
          <button
            className="rounded-xl border border-slate-300 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={props.activityPagination.page <= 1}
            onClick={props.onPreviousActivityPage}
            type="button"
          >
            {spanish ? "Anterior" : "Previous"}
          </button>
          <span>{spanish ? "Página" : "Page"} {props.activityPagination.page} {spanish ? "de" : "of"} {totalPages}</span>
          <button
            className="rounded-xl border border-slate-300 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={props.activityPagination.page >= totalPages}
            onClick={props.onNextActivityPage}
            type="button"
          >
            {spanish ? "Siguiente" : "Next"}
          </button>
        </div>
      </div>
    </section>
  );
}
