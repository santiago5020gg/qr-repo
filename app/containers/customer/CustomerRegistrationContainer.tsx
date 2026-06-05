import { useRouter } from "next/router";
import { useState } from "react";

import {
  CustomerRegistrationForm,
  type CustomerRegistrationValues,
} from "@/components/customer/CustomerRegistrationForm";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { usePublicBusiness } from "@/hooks/usePublicBusiness";

export function CustomerRegistrationContainer() {
  const router = useRouter();
  const token = typeof router.query.token === "string" ? router.query.token : undefined;
  const { data, error: loadError, isLoading } = usePublicBusiness(token);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isLoading || !token) return <LoadingState />;
  if (loadError || !data?.business) return <ErrorState message="No se pudo encontrar este negocio." />;

  const handleSubmit = async (values: CustomerRegistrationValues) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/public/register/${token}`, {
        body: JSON.stringify(values),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload = (await response.json()) as {
        challengeId?: string;
        membershipToken?: string;
        message?: string;
        testOtpCode?: string;
      };
      if (!response.ok || !payload.challengeId || !payload.membershipToken) throw new Error(payload.message ?? "No se pudo completar el registro");
      await router.push({
        pathname: "/cliente/verificar",
        query: {
          challengeId: payload.challengeId,
          locale: values.locale,
          membershipToken: payload.membershipToken,
          ...(payload.testOtpCode ? { testOtpCode: payload.testOtpCode } : {}),
        },
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "No se pudo completar el registro");
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomerRegistrationForm
      business={data.business}
      draftKey={`customer-registration:${token}`}
      error={error}
      loading={loading}
      locale="es"
      onSubmit={handleSubmit}
    />
  );
}
