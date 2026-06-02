import type { CustomerListItem } from "@/server/customers/customerQueryService";

export function CustomerMobileCards({
  items,
  onSelect,
}: {
  items: CustomerListItem[];
  onSelect: (membershipId: string) => void;
}) {
  return (
    <ul className="grid gap-3 md:hidden">
      {items.map((item) => (
        <li className="rounded-2xl border border-slate-200 bg-white p-4" key={item.membershipId}>
          <button className="text-left font-bold text-indigo-700" onClick={() => onSelect(item.membershipId)} type="button">
            {item.fullName}
          </button>
          <p className="mt-1 text-sm text-slate-600">{item.phone} · {item.email}</p>
          <p className="mt-3 text-sm">{item.currentStamps}/{item.requiredStamps} sellos · {item.totalVisits} visitas</p>
          <p className="mt-1 text-xs text-slate-500">Cumpleaños: {item.birthDate} · Última visita: {item.lastVisitAt?.slice(0, 10) ?? "-"}</p>
        </li>
      ))}
    </ul>
  );
}
