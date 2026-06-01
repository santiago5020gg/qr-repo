import { useState } from "react";

import {
  BusinessSettingsForm,
  type BusinessSettingsValues,
} from "@/components/business/BusinessSettingsForm";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { useBusiness, type Business } from "@/hooks/useBusiness";

function toValues(business: Business): BusinessSettingsValues {
  return {
    address: business.address,
    contactEmail: business.contactEmail,
    instagram: business.instagram,
    logoUrl: business.logoUrl,
    name: business.name,
    phoneCountryCode: business.phoneCountryCode,
    phoneNumber: business.phoneNumber,
    primaryColor: business.primaryColor,
    requiredStamps: business.loyaltyProgram?.requiredStamps ?? 8,
    rewardText: business.loyaltyProgram?.rewardText ?? "",
  };
}

async function uploadLogo(file: File) {
  const body = new FormData();
  body.set("file", file);
  const response = await fetch("/api/business/logo", { body, method: "POST" });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(payload?.message ?? "No se pudo subir el logo");
  }
  const payload = (await response.json()) as { url: string };
  return payload.url;
}

export function BusinessSettingsContainer() {
  const { data, error: loadError, isLoading, mutate } = useBusiness();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isLoading) {
    return <LoadingState message="Cargando negocio..." />;
  }
  if (loadError) {
    return <ErrorState message="No se pudo cargar el negocio." />;
  }
  if (!data?.business) {
    return <ErrorState message="Configura tu negocio antes de abrir los ajustes." />;
  }

  const handleSubmit = async (values: BusinessSettingsValues) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/business", {
        body: JSON.stringify(values),
        headers: { "Content-Type": "application/json" },
        method: "PUT",
      });
      if (!response.ok) {
        throw new Error("No se pudieron guardar los cambios");
      }
      await mutate();
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "No se pudieron guardar los cambios",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <BusinessSettingsForm
      error={error}
      loading={loading}
      mode="settings"
      onSubmit={handleSubmit}
      onUploadLogo={uploadLogo}
      values={toValues(data.business)}
    />
  );
}
