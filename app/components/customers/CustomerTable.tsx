import type { CustomerListItem } from "@/server/customers/customerQueryService";

export function CustomerTable({
  items,
  onSelect,
}: {
  items: CustomerListItem[];
  onSelect: (membershipId: string) => void;
}) {
  return (
    <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">Cliente</th>
            <th className="px-4 py-3">Teléfono</th>
            <th className="px-4 py-3">Sellos</th>
            <th className="px-4 py-3">Visitas</th>
            <th className="px-4 py-3">Cumpleaños</th>
            <th className="px-4 py-3">Última visita</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr className="border-t border-slate-100" key={item.membershipId}>
              <td className="px-4 py-3">
                <button className="font-bold text-indigo-700" onClick={() => onSelect(item.membershipId)} type="button">
                  {item.fullName}
                </button>
                <span className="block text-xs text-slate-500">{item.email}</span>
              </td>
              <td className="px-4 py-3">{item.phone}</td>
              <td className="px-4 py-3">{item.currentStamps}/{item.requiredStamps}</td>
              <td className="px-4 py-3">{item.totalVisits}</td>
              <td className="px-4 py-3">{item.birthDate}</td>
              <td className="px-4 py-3">{item.lastVisitAt?.slice(0, 10) ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
