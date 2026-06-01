import { useState } from "react";

import { OwnerRegisterForm } from "@/components/auth/OwnerRegisterForm";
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
    apiError: "Unable to create the owner account",
    emailAlreadyRegistered: "Email already registered",
    networkError: "A network error occurred",
  },
  es: {
    apiError: "No se pudo crear la cuenta de due\u00f1o",
    emailAlreadyRegistered: "El correo ya est\u00e1 registrado",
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

export function OwnerRegisterContainer({ locale }: { locale: Locale }) {
  const router = useRouter();
  const labels = copy[locale];
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async ({
    email,
    password,
  }: {
    confirmPassword: string;
    email: string;
    password: string;
  }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/owner/register", {
        body: JSON.stringify({ email, locale, password }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });

      if (!response.ok) {
        setError(response.status === 409 ? labels.emailAlreadyRegistered : labels.apiError);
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

  return <OwnerRegisterForm error={error} loading={loading} locale={locale} onSubmit={handleSubmit} />;
}
