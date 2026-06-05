import { useState, type CSSProperties, type ReactNode } from "react";

import { getBrandTheme } from "@/lib/brandTheme";

type AppShellProps = {
  brand: ReactNode;
  brandColor?: string;
  navigation: ReactNode;
  children: ReactNode;
  logout?: ReactNode;
};

export function AppShell({ brand, brandColor, navigation, children, logout }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const theme = getBrandTheme(brandColor);
  const shellStyle = {
    "--owner-brand": theme.brandColor,
    "--owner-brand-border": theme.brandColorBorder,
    "--owner-brand-soft": theme.brandColorSoft,
  } as CSSProperties;

  return (
    <div
      className="min-h-screen bg-[#f7f3ec] text-slate-950"
      data-testid="owner-shell"
      style={shellStyle}
    >
      <header className="border-b border-black/5 bg-white/85 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          {brand}
          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Cerrar menu" : "Abrir menu"}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            Menu
          </button>
        </div>
        <div className={`${menuOpen ? "block" : "hidden"} border-t border-slate-100 px-5 py-4`}>
          <nav>{navigation}</nav>
          {logout ? <div className="mt-4">{logout}</div> : null}
        </div>
      </header>

      <div className="mx-auto flex min-h-screen max-w-7xl">
        <aside className="hidden w-64 shrink-0 border-r border-black/5 bg-white/85 px-5 py-7 shadow-xl shadow-amber-950/5 backdrop-blur lg:flex lg:flex-col">
          <div>{brand}</div>
          <nav className="mt-10 flex-1">{navigation}</nav>
          {logout ? <div className="mt-8">{logout}</div> : null}
        </aside>
        <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
