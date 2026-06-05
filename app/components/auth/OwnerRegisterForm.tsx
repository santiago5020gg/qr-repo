import { useMemo, useState } from "react";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import type { Locale } from "@/lib/i18n";

type OwnerRegisterValues = {
  confirmPassword: string;
  email: string;
  password: string;
};

type OwnerRegisterFormProps = {
  error?: string | null;
  locale: Locale;
  loading?: boolean;
  onSubmit: (values: OwnerRegisterValues) => void | Promise<void>;
};

const copy = {
  en: {
    email: "Email",
    emailInvalid: "Enter a valid email",
    heading: "Owner registration",
    password: "Password",
    passwordShort: "Password must be at least 8 characters",
    submit: "Create account",
    summary: "Create the primary access for your business.",
    confirmPassword: "Confirm password",
    confirmMismatch: "Passwords do not match",
  },
  es: {
    email: "Correo",
    emailInvalid: "Ingresa un correo v\u00e1lido",
    heading: "Registrar due\u00f1o",
    password: "Contrase\u00f1a",
    passwordShort: "La contrase\u00f1a debe tener al menos 8 caracteres",
    submit: "Crear cuenta",
    summary: "Crea el acceso principal de tu negocio.",
    confirmPassword: "Confirmar contrase\u00f1a",
    confirmMismatch: "Las contrase\u00f1as no coinciden",
  },
} as const;

function isEmailValid(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function OwnerRegisterForm({
  error,
  locale,
  loading = false,
  onSubmit,
}: OwnerRegisterFormProps) {
  const labels = copy[locale];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const validation = useMemo(() => {
    const normalizedEmail = email.trim();
    const emailError = normalizedEmail.length > 0 && !isEmailValid(normalizedEmail)
      ? labels.emailInvalid
      : null;
    const passwordError = password.length > 0 && password.length < 8 ? labels.passwordShort : null;
    const confirmError =
      confirmPassword.length > 0 && confirmPassword !== password ? labels.confirmMismatch : null;
    const canSubmit =
      isEmailValid(normalizedEmail) &&
      password.length >= 8 &&
      confirmPassword === password &&
      !loading;

    return {
      canSubmit,
      confirmError,
      emailError,
      passwordError,
    };
  }, [confirmPassword, email, labels, loading, password]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validation.canSubmit) {
      return;
    }

    await onSubmit({
      confirmPassword,
      email: email.trim().toLowerCase(),
      password,
    });
  };

  return (
    <section className="flex min-h-screen w-full items-center justify-center bg-[#f7f3ec] px-6 py-12">
      <form
        aria-label="Registro de dueno"
        className="w-full max-w-md rounded-3xl border border-black/5 bg-white/90 p-8 shadow-2xl shadow-amber-950/10"
        onSubmit={handleSubmit}
      >
        <div className="space-y-2">
          <h1 className="text-3xl font-black tracking-tight text-slate-950">{labels.heading}</h1>
          <p className="text-sm leading-6 text-slate-600">{labels.summary}</p>
        </div>

        {error ? (
          <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-6 grid gap-4">
          <TextField
            autoComplete="email"
            disabled={loading}
            error={validation.emailError ?? undefined}
            label={labels.email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            value={email}
          />
          <TextField
            autoComplete="new-password"
            disabled={loading}
            error={validation.passwordError ?? undefined}
            label={labels.password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            value={password}
          />
          <TextField
            autoComplete="new-password"
            disabled={loading}
            error={validation.confirmError ?? undefined}
            label={labels.confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            type="password"
            value={confirmPassword}
          />
        </div>

        <Button brandColor="#065F46" className="mt-6 w-full" loading={loading} type="submit" disabled={!validation.canSubmit}>
          {labels.submit}
        </Button>
      </form>
    </section>
  );
}
