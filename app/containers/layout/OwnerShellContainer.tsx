import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, type ReactNode } from "react";
import useSWR from "swr";

import { AppShell } from "@/components/layout/AppShell";
import { LoadingState } from "@/components/ui/LoadingState";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { useBusiness } from "@/hooks/useBusiness";
import { useLocale } from "@/hooks/useLocale";
import { getBrandTheme } from "@/lib/brandTheme";
import { fetcher } from "@/lib/fetcher";
import { translate } from "@/lib/i18n";
import type { OwnerAuthResponse } from "@/server/auth/ownerSession";

const routes = [
  ["/panel", "nav.dashboard"],
  ["/panel/mi-qr", "nav.qr"],
  ["/panel/escanear", "nav.scan"],
  ["/panel/clientes", "nav.customers"],
  ["/panel/ajustes", "nav.settings"],
] as const;

export function OwnerShellContainer({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { locale, setLocale } = useLocale();
  const auth = useSWR<OwnerAuthResponse>("/api/auth/owner/me", fetcher);
  const business = useBusiness();

  useEffect(() => {
    if (auth.error) void router.replace("/ingresar");
    if (auth.data && !auth.data.businessConfigured) void router.replace("/configurar-negocio");
  }, [auth.data, auth.error, router]);

  if (auth.isLoading || business.isLoading || !auth.data || !business.data?.business) {
    return <LoadingState message={locale === "es" ? "Cargando panel..." : "Loading panel..."} />;
  }

  const theme = getBrandTheme(business.data.business.primaryColor);
  const navigation = (
    <div className="grid gap-2">
      {routes.map(([href, label]) => {
        const active = router.pathname === href;
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              active ? "" : "text-slate-700 hover:bg-white/70"
            }`}
            href={href}
            key={href}
            style={
              active
                ? {
                    backgroundColor: theme.brandColorSoft,
                    color: theme.brandColor,
                  }
                : undefined
            }
          >
            {translate(locale, label)}
          </Link>
        );
      })}
      <div className="mt-3">
        <LocaleSwitcher locale={locale} onLocaleChange={setLocale} />
      </div>
    </div>
  );
  const logout = (
    <button
      className="w-full rounded-full border border-slate-300 bg-white/70 px-4 py-2 text-left text-sm font-bold text-slate-800 transition hover:border-slate-500"
      onClick={async () => {
        await fetch("/api/auth/owner/logout", { method: "POST" });
        await router.replace("/ingresar");
      }}
      type="button"
    >
      {locale === "es" ? "Cerrar sesion" : "Log out"}
    </button>
  );

  return (
    <AppShell
      brand={<strong>{business.data.business.name}</strong>}
      brandColor={theme.brandColor}
      logout={logout}
      navigation={navigation}
    >
      {children}
    </AppShell>
  );
}
