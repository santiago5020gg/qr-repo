import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import type { Locale } from "@/lib/i18n";

type OwnerLoginValues = {
  email: string;
  password: string;
};

type OwnerLoginFormProps = {
  error?: string | null;
  locale: Locale;
  loading?: boolean;
  onSubmit: (values: OwnerLoginValues) => void | Promise<void>;
};

const copy = {
  en: {
    email: "Email",
    emailInvalid: "Enter a valid email",
    heading: "Owner sign in",
    password: "Password",
    passwordRequired: "Enter your password",
    submit: "Log in",
    summary: "Use your owner account to access the dashboard.",
  },
  es: {
    email: "Correo",
    emailInvalid: "Ingresa un correo v\u00e1lido",
    heading: "Ingresar due\u00f1o",
    password: "Contrase\u00f1a",
    passwordRequired: "Ingresa tu contrase\u00f1a",
    submit: "Ingresar",
    summary: "Usa tu cuenta de due\u00f1o para acceder al panel.",
  },
} as const;

function isEmailValid(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function OwnerLoginForm({
  error,
  locale,
  loading = false,
  onSubmit,
}: OwnerLoginFormProps) {
  const labels = copy[locale];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const normalizedEmail = email.trim();
  const emailError =
    normalizedEmail.length > 0 && !isEmailValid(normalizedEmail) ? labels.emailInvalid : null;
  const passwordError =
    (passwordTouched || submitAttempted) && password.length === 0 ? labels.passwordRequired : null;
  const canSubmit = isEmailValid(normalizedEmail) && !loading;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitAttempted(true);

    if (!isEmailValid(normalizedEmail) || password.length === 0) {
      return;
    }

    await onSubmit({
      email: email.trim().toLowerCase(),
      password,
    });
  };

  return (
    <section className="flex min-h-screen w-full items-center justify-center bg-[#f7f3ec] px-6 py-12">
      <form
        aria-label="Ingreso de dueno"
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
            error={emailError ?? undefined}
            label={labels.email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            value={email}
          />
          <TextField
            autoComplete="current-password"
            disabled={loading}
            error={passwordError ?? undefined}
            label={labels.password}
            onBlur={() => setPasswordTouched(true)}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            value={password}
          />
        </div>

        <Button brandColor="#065F46" className="mt-6 w-full" loading={loading} type="submit" disabled={!canSubmit}>
          {labels.submit}
        </Button>
      </form>
    </section>
  );
}
