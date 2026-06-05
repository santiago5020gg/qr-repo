import { useEffect, useMemo, useState } from "react";
import Image from "next/image";

import type { PublicBusiness } from "@/hooks/usePublicBusiness";
import { Button } from "@/components/ui/Button";
import { CountryCodeSelect } from "@/components/ui/CountryCodeSelect";

export type CustomerRegistrationValues = {
  birthDay: number;
  birthMonth: number;
  birthYear: number;
  consent: boolean;
  email: string;
  fullName: string;
  locale: "es" | "en";
  phoneCountryCode: string;
  phoneNumber: string;
};

type CustomerRegistrationFormProps = {
  business: PublicBusiness;
  draftKey?: string;
  error?: string | null;
  loading?: boolean;
  locale: "es" | "en";
  onSubmit: (values: CustomerRegistrationValues) => void | Promise<void>;
};

const labels = {
  en: {
    button: "Register and get my card",
    consent: "I accept personal-data processing under Panama Law 81",
    day: "Day",
    email: "Email",
    month: "Month",
    name: "Full name",
    phone: "Phone",
    phoneCode: "Country code",
    reward: "Your reward",
    year: "Year",
  },
  es: {
    button: "Registrarme y obtener mi tarjeta",
    consent: "Acepto el tratamiento de datos personales según la Ley 81 de Panamá",
    day: "Día",
    email: "Correo electrónico",
    month: "Mes",
    name: "Nombre completo",
    phone: "Teléfono",
    phoneCode: "Código de país",
    reward: "Tu premio",
    year: "Año",
  },
};

function range(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

function createInitialValues(locale: "es" | "en"): CustomerRegistrationValues {
  return {
    birthDay: 0,
    birthMonth: 0,
    birthYear: 0,
    consent: false,
    email: "",
    fullName: "",
    locale,
    phoneCountryCode: "+507",
    phoneNumber: "",
  };
}

function readDraft(draftKey: string | undefined, locale: "es" | "en") {
  const fallback = createInitialValues(locale);
  if (!draftKey || typeof window === "undefined") return fallback;

  try {
    const stored = window.sessionStorage.getItem(draftKey);
    if (!stored) return fallback;
    const parsed = JSON.parse(stored) as Partial<CustomerRegistrationValues>;

    return {
      ...fallback,
      ...parsed,
      locale,
    };
  } catch {
    return fallback;
  }
}

export function CustomerRegistrationForm({
  business,
  draftKey,
  error,
  loading = false,
  locale,
  onSubmit,
}: CustomerRegistrationFormProps) {
  const copy = labels[locale];
  const [values, setValues] = useState<CustomerRegistrationValues>(() => readDraft(draftKey, locale));
  const valid = useMemo(
    () =>
      Boolean(
        values.birthDay &&
          values.birthMonth &&
          values.birthYear &&
          values.consent &&
          values.email.trim() &&
          values.fullName.trim() &&
          values.phoneCountryCode.trim() &&
          values.phoneNumber.trim(),
      ),
    [values],
  );

  const update = (next: Partial<CustomerRegistrationValues>) =>
    setValues((current) => ({ ...current, ...next }));

  useEffect(() => {
    if (!draftKey) return;
    window.sessionStorage.setItem(draftKey, JSON.stringify(values));
  }, [draftKey, values]);

  return (
    <form
      className="mx-auto max-w-md rounded-3xl bg-white p-6 shadow-xl shadow-slate-200/70"
      onSubmit={(event) => {
        event.preventDefault();
        if (valid && !loading) {
          void onSubmit(values);
        }
      }}
    >
      <header className="text-center">
        {business.logoUrl ? (
          <Image alt="" className="mx-auto h-16 w-16 rounded-full object-cover" height={64} src={business.logoUrl} unoptimized width={64} />
        ) : null}
        <h1 className="mt-3 text-2xl font-black text-slate-950">{business.name}</h1>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
          {copy.reward}
        </p>
        <p className="mt-1 text-lg font-bold" style={{ color: business.primaryColor }}>
          {business.loyaltyProgram?.rewardText}
        </p>
        <p className="mt-1 text-sm text-slate-600">
          {business.loyaltyProgram?.requiredStamps} sellos
        </p>
      </header>
      {error ? <p className="mt-4 text-sm text-red-700" role="alert">{error}</p> : null}
      <div className="mt-6 grid gap-4">
        <label className="grid gap-1 text-sm font-medium">
          {copy.name}
          <input className="rounded-lg border border-slate-300 px-3 py-2" onChange={(event) => update({ fullName: event.target.value })} value={values.fullName} />
        </label>
        <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
          <CountryCodeSelect
            disabled={loading}
            label={copy.phoneCode}
            onChange={(event) => update({ phoneCountryCode: event.target.value })}
            value={values.phoneCountryCode}
          />
          <label className="grid gap-1 text-sm font-medium">
            {copy.phone}
            <input className="rounded-lg border border-slate-300 px-3 py-2" onChange={(event) => update({ phoneNumber: event.target.value })} value={values.phoneNumber} />
          </label>
        </div>
        <label className="grid gap-1 text-sm font-medium">
          {copy.email}
          <input className="rounded-lg border border-slate-300 px-3 py-2" onChange={(event) => update({ email: event.target.value })} type="email" value={values.email} />
        </label>
        <div className="grid grid-cols-3 gap-3">
          {[
            [copy.year, "birthYear", range(1920, new Date().getFullYear()).reverse()],
            [copy.month, "birthMonth", range(1, 12)],
            [copy.day, "birthDay", range(1, 31)],
          ].map(([label, field, options]) => (
            <label className="grid gap-1 text-sm font-medium" key={String(field)}>
              {String(label)}
              <select className="rounded-lg border border-slate-300 px-2 py-2" onChange={(event) => update({ [String(field)]: Number(event.target.value) })} value={values[field as "birthDay" | "birthMonth" | "birthYear"]}>
                <option value={0}>--</option>
                {(options as number[]).map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
          ))}
        </div>
        <label className="flex gap-3 text-sm text-slate-700">
          <input checked={values.consent} onChange={(event) => update({ consent: event.target.checked })} type="checkbox" />
          {copy.consent}
        </label>
        <Button disabled={!valid} loading={loading} type="submit">{copy.button}</Button>
      </div>
    </form>
  );
}
