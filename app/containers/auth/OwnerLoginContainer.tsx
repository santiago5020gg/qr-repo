import { useState } from "react";

import { OwnerLoginForm } from "@/components/auth/OwnerLoginForm";
import type { Locale } from "@/lib/i18n";

import { useRouter } from "next/router";

type OwnerAuthResponse = {
  businessConfigured: boolean;
  owner: {
    email: string;
    id: string;
    locale: Locale;
  };
};

const copy = {
  en: {
    apiError: "Unable to sign in",
    invalidCredentials: "Invalid email or password",
    networkError: "A network error occurred",
  },
  es: {
    apiError: "No se pudo iniciar sesi\u00f3n",
    invalidCredentials: "Correo o contrase\u00f1a inv\u00e1lidos",
    networkError: "Ocurri\u00f3 un error de red",
  },
} as const;

async function readJson<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function OwnerLoginContainer({ locale }: { locale: Locale }) {
  const router = useRouter();
  const labels = copy[locale];
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async ({ email, password }: { email: string; password: string }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/owner/login", {
        body: JSON.stringify({ email, password }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      if (!response.ok) {
        setError(response.status === 401 ? labels.invalidCredentials : labels.apiError);
        return;
      }

      const payload = await readJson<OwnerAuthResponse>(response);
      router.replace(payload?.businessConfigured ? "/panel" : "/configurar-negocio");
    } catch {
      setError(labels.networkError);
    } finally {
      setLoading(false);
    }
  };

  return <OwnerLoginForm error={error} loading={loading} locale={locale} onSubmit={handleSubmit} />;
}
