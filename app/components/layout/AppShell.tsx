import { useState, type ReactNode } from "react";

type AppShellProps = {
  brand: ReactNode;
  navigation: ReactNode;
  children: ReactNode;
  logout?: ReactNode;
};

export function AppShell({ brand, navigation, children, logout }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          {brand}
          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            Menú
          </button>
        </div>
        <div className={`${menuOpen ? "block" : "hidden"} border-t border-slate-100 px-5 py-4`}>
          <nav>{navigation}</nav>
          {logout ? <div className="mt-4">{logout}</div> : null}
        </div>
      </header>

      <div className="mx-auto flex min-h-screen max-w-7xl">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-5 py-7 lg:flex lg:flex-col">
          <div>{brand}</div>
          <nav className="mt-10 flex-1">{navigation}</nav>
          {logout ? <div className="mt-8">{logout}</div> : null}
        </aside>
        <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
