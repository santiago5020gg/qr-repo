export type MembershipSummary = {
  currentStamps: number;
  email: string;
  fullName: string;
  membershipId: string;
  phone: string;
  requiredStamps: number;
};

type ManualCustomerSearchProps = {
  items: MembershipSummary[];
  loading?: boolean;
  onChange: (value: string) => void;
  onSelect: (item: MembershipSummary) => void;
  query: string;
};

export function ManualCustomerSearch({
  items,
  loading,
  onChange,
  onSelect,
  query,
}: ManualCustomerSearchProps) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow">
      <h2 className="text-lg font-black">Búsqueda manual</h2>
      <label className="mt-4 grid gap-2 text-sm font-bold">
        Buscar por nombre, teléfono o correo
        <input
          className="rounded-xl border border-slate-300 px-4 py-3 font-normal"
          onChange={(event) => onChange(event.target.value)}
          type="search"
          value={query}
        />
      </label>
      {loading ? <p className="mt-3 text-sm text-slate-500">Buscando...</p> : null}
      <ul className="mt-4 grid gap-2">
        {items.map((item) => (
          <li key={item.membershipId}>
            <button
              className="w-full rounded-xl border border-slate-200 p-3 text-left hover:bg-slate-50"
              onClick={() => onSelect(item)}
              type="button"
            >
              <strong>{item.fullName}</strong>
              <span className="block text-sm text-slate-600">{item.phone} · {item.email}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
