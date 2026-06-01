import { useCallback, useEffect, useState } from "react";

import type { Locale } from "@/lib/i18n";

const localeCookie = "loyalty_locale";

function isLocale(value: string | undefined): value is Locale {
  return value === "es" || value === "en";
}

export function parseLocaleCookie(cookieHeader: string): Locale | undefined {
  const cookieValue = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${localeCookie}=`))
    ?.slice(localeCookie.length + 1)
    .trim();

  return isLocale(cookieValue) ? cookieValue : undefined;
}

export function serializeLocaleCookie(locale: Locale, secure: boolean): string {
  return `${localeCookie}=${locale}; path=/; max-age=31536000; SameSite=Lax${
    secure ? "; Secure" : ""
  }`;
}

function resolveLocale(): Locale {
  const cookieLocale = parseLocaleCookie(document.cookie);

  if (cookieLocale) {
    return cookieLocale;
  }

  if (navigator.language.toLowerCase().startsWith("en")) {
    return "en";
  }

  return "es";
}

export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>("es");

  useEffect(() => {
    let mounted = true;

    queueMicrotask(() => {
      if (mounted) {
        setLocaleState(resolveLocale());
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);

    if (typeof document !== "undefined") {
      document.cookie = serializeLocaleCookie(nextLocale, process.env.NODE_ENV === "production");
    }
  }, []);

  return { locale, setLocale };
}
