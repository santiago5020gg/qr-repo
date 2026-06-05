import { useMemo, useState } from "react";

import { BusinessIdentityStep } from "@/components/business/BusinessIdentityStep";
import { BusinessProgramStep } from "@/components/business/BusinessProgramStep";
import { Button } from "@/components/ui/Button";
import { normalizeBrandColor } from "@/lib/brandTheme";
import { normalizeInstagram } from "@/server/business/instagram";

export type BusinessSettingsValues = {
  address: string;
  contactEmail: string;
  instagram: string;
  logoUrl: string | null;
  name: string;
  phoneCountryCode: string;
  phoneNumber: string;
  primaryColor: string;
  requiredStamps: number;
  rewardText: string;
};

type BusinessSettingsFormProps = {
  error?: string | null;
  loading?: boolean;
  mode: "onboarding" | "settings";
  onSubmit: (values: BusinessSettingsValues) => void | Promise<void>;
  onUploadLogo: (file: File) => Promise<string | null | undefined> | string | null | undefined;
  values: BusinessSettingsValues;
};

function instagramError(instagram: string) {
  if (!instagram.trim()) {
    return null;
  }

  try {
    normalizeInstagram(instagram.trim());
    return null;
  } catch {
    return "Instagram no válido";
  }
}

function isValid(values: BusinessSettingsValues) {
  return Boolean(
    values.name.trim() &&
      values.address.trim() &&
      values.contactEmail.trim() &&
      values.phoneCountryCode.trim() &&
      values.phoneNumber.trim() &&
      values.rewardText.trim() &&
      values.requiredStamps >= 2 &&
      values.requiredStamps <= 20 &&
      !instagramError(values.instagram) &&
      values.instagram.trim(),
  );
}

export function BusinessSettingsForm({
  error,
  loading = false,
  mode,
  onSubmit,
  onUploadLogo,
  values,
}: BusinessSettingsFormProps) {
  const [draft, setDraft] = useState(values);
  const [step, setStep] = useState<"identity" | "program">(
    mode === "onboarding" ? "identity" : "program",
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const brandColor = normalizeBrandColor(draft.primaryColor);

  const validation = useMemo(
    () => ({
      instagramError: instagramError(draft.instagram),
      valid: isValid(draft),
    }),
    [draft],
  );

  const handleChange = (nextValues: Partial<BusinessSettingsValues>) => {
    setDraft((current) => ({ ...current, ...nextValues }));
  };

  const handleUploadLogo = async (file: File) => {
    setUploadError(null);
    try {
      const logoUrl = await onUploadLogo(file);
      if (logoUrl) {
        handleChange({ logoUrl });
      }
    } catch (logoError) {
      setUploadError(
        logoError instanceof Error ? logoError.message : "No se pudo subir el logo",
      );
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validation.valid || loading) {
      return;
    }
    await onSubmit(draft);
  };

  if (step === "identity") {
    return (
      <section className="mx-auto max-w-3xl rounded-3xl border border-black/5 bg-white/90 p-6 shadow-2xl shadow-amber-950/10 sm:p-8">
        <h1 className="text-2xl font-black text-slate-950">Configura tu negocio</h1>
        <p className="mt-2 text-sm text-slate-600">Agrega el nombre y el logo de tu marca.</p>
        {uploadError ? (
          <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {uploadError}
          </p>
        ) : null}
        <div className="mt-6">
          <BusinessIdentityStep
            disabled={loading}
            logoUrl={draft.logoUrl}
            name={draft.name}
            onChange={handleChange}
            onUploadLogo={handleUploadLogo}
          />
        </div>
        <Button
          brandColor={brandColor}
          className="mt-6 w-full"
          disabled={!draft.name.trim() || loading}
          onClick={() => setStep("program")}
        >
          Siguiente
        </Button>
      </section>
    );
  }

  return (
    <form
      className="mx-auto max-w-3xl rounded-3xl border border-black/5 bg-white/90 p-6 shadow-2xl shadow-amber-950/10 sm:p-8"
      onSubmit={handleSubmit}
    >
      <h1 className="text-2xl font-black text-slate-950">
        {mode === "onboarding" ? "Programa de lealtad" : "Ajustes del negocio"}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Define los datos de contacto y la recompensa para tus clientes.
      </p>
      {error || uploadError ? (
        <p className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error ?? uploadError}
        </p>
      ) : null}
      <div className="mt-6">
        {mode === "settings" ? (
          <div className="mb-6">
            <BusinessIdentityStep
              disabled={loading}
              logoUrl={draft.logoUrl}
              name={draft.name}
              onChange={handleChange}
              onUploadLogo={handleUploadLogo}
            />
          </div>
        ) : null}
        <BusinessProgramStep
          disabled={loading}
          instagramError={validation.instagramError}
          onChange={handleChange}
          values={draft}
        />
      </div>
      <div className="mt-6 flex gap-3">
        {mode === "onboarding" ? (
          <Button disabled={loading} onClick={() => setStep("identity")} variant="secondary">
            Atrás
          </Button>
        ) : null}
        <Button brandColor={brandColor} disabled={!validation.valid} loading={loading} type="submit">
          {mode === "onboarding" ? "Crear negocio" : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}
