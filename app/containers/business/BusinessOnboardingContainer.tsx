import { useState } from "react";
import { useRouter } from "next/router";

import {
  BusinessSettingsForm,
  type BusinessSettingsValues,
} from "@/components/business/BusinessSettingsForm";

const initialValues: BusinessSettingsValues = {
  address: "",
  contactEmail: "",
  instagram: "",
  logoUrl: null,
  name: "",
  phoneCountryCode: "+507",
  phoneNumber: "",
  primaryColor: "#6366F1",
  requiredStamps: 8,
  rewardText: "",
};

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

export function BusinessOnboardingContainer() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: BusinessSettingsValues) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/business", {
        body: JSON.stringify(values),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("No se pudo crear el negocio");
      }
      await router.replace("/panel/ajustes");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "No se pudo crear el negocio");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BusinessSettingsForm
      error={error}
      loading={loading}
      mode="onboarding"
      onSubmit={handleSubmit}
      onUploadLogo={uploadLogo}
      values={initialValues}
    />
  );
}
