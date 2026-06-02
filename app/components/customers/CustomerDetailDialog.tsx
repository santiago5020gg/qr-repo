import type { ReactNode } from "react";

import type { CustomerDetail } from "@/server/customers/customerQueryService";

export function CustomerDetailDialog({
  customer,
  editor,
  onClose,
}: {
  customer: CustomerDetail;
  editor: ReactNode;
  onClose: () => void;
}) {
  return (
    <div aria-label={`Detalle de ${customer.fullName}`} aria-modal="true" className="fixed inset-0 z-40 overflow-y-auto bg-slate-950/50 p-5" role="dialog">
      <div className="mx-auto grid max-w-2xl gap-5 rounded-3xl bg-slate-50 p-5 shadow-xl">
        <div className="flex justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">{customer.fullName}</h2>
            <p className="mt-1 text-sm text-slate-600">{customer.phone} · {customer.email}</p>
          </div>
          <button aria-label="Cerrar detalle" className="h-10 rounded-xl border border-slate-300 px-3" onClick={onClose} type="button">Cerrar</button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <p className="rounded-xl bg-white p-3 text-sm"><strong>{customer.currentStamps}/{customer.requiredStamps}</strong><span className="block text-slate-500">Sellos activos</span></p>
          <p className="rounded-xl bg-white p-3 text-sm"><strong>{customer.totalVisits}</strong><span className="block text-slate-500">Visitas</span></p>
          <p className="rounded-xl bg-white p-3 text-sm"><strong>{customer.lastVisitAt?.slice(0, 10) ?? "-"}</strong><span className="block text-slate-500">Última visita</span></p>
        </div>
        {editor}
        <section className="rounded-2xl bg-white p-4">
          <h3 className="font-bold">Actividad reciente</h3>
          <ul className="mt-3 grid gap-2 text-sm text-slate-600">
            {customer.activity.map((event) => <li key={event.id}>{event.occurredAt.slice(0, 10)} · {event.type}</li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
