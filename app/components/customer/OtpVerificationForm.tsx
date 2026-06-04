import { useState } from "react";

import { Button } from "@/components/ui/Button";

type OtpVerificationFormProps = {
  error?: string | null;
  loading?: boolean;
  locale: "es" | "en";
  onSubmit: (code: string) => void | Promise<void>;
  testOtpCode?: string;
};

export function OtpVerificationForm({
  error,
  loading = false,
  locale,
  onSubmit,
  testOtpCode,
}: OtpVerificationFormProps) {
  const [code, setCode] = useState("");
  const spanish = locale === "es";
  return (
    <form className="mx-auto max-w-sm rounded-3xl bg-white p-6 shadow-xl" onSubmit={(event) => {
      event.preventDefault();
      if (/^\d{6}$/.test(code)) void onSubmit(code);
    }}>
      <h1 className="text-2xl font-black">{spanish ? "Verifica tu correo" : "Verify your email"}</h1>
      <p className="mt-2 text-sm text-slate-600">{spanish ? "Ingresa el código de seis dígitos que enviamos a tu correo." : "Enter the six-digit code sent to your email."}</p>
      {testOtpCode ? (
        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
          {spanish ? `Código de prueba: ${testOtpCode}` : `Test code: ${testOtpCode}`}
        </p>
      ) : null}
      {error ? <p className="mt-4 text-sm text-red-700" role="alert">{error}</p> : null}
      <label className="mt-5 grid gap-1 text-sm font-medium">
        {spanish ? "Código OTP" : "OTP code"}
        <input autoComplete="one-time-code" className="rounded-lg border border-slate-300 px-3 py-3 text-center text-xl tracking-[0.4em]" inputMode="numeric" maxLength={6} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} value={code} />
      </label>
      <Button className="mt-5 w-full" disabled={!/^\d{6}$/.test(code)} loading={loading} type="submit">{spanish ? "Verificar y abrir tarjeta" : "Verify and open card"}</Button>
    </form>
  );
}
