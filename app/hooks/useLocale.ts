import { useCallback, useState } from "react";

import type { Locale } from "@/lib/i18n";

const localeCookie = "loyalty_locale";

function isLocale(value: string | undefined): value is Locale {
  return value === "es" || value === "en";
}

function getInitialLocale(): Locale {
  if (typeof document !== "undefined") {
    const cookieValue = document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith(`${localeCookie}=`))
      ?.split("=")[1];

    if (isLocale(cookieValue)) {
      return cookieValue;
    }
  }

  if (typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("en")) {
    return "en";
  }

  return "es";
}

export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);

    if (typeof document !== "undefined") {
      document.cookie = `${localeCookie}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    }
  }, []);

  return { locale, setLocale };
}
