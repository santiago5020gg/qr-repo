import { useRouter } from "next/router";
import { useState } from "react";

import { OtpVerificationForm } from "@/components/customer/OtpVerificationForm";

export function OtpVerificationContainer() {
  const router = useRouter();
  const challengeId = typeof router.query.challengeId === "string" ? router.query.challengeId : "";
  const membershipToken = typeof router.query.membershipToken === "string" ? router.query.membershipToken : "";
  const locale = router.query.locale === "en" ? "en" : "es";
  const testOtpCode = typeof router.query.testOtpCode === "string"
    ? router.query.testOtpCode
    : undefined;
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (code: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/customer/verify-otp", {
        body: JSON.stringify({ challengeId, code, membershipToken }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload = (await response.json()) as { membershipToken?: string; message?: string };
      if (!response.ok || !payload.membershipToken) throw new Error(payload.message ?? "OTP inválido");
      await router.push(`/cliente/tarjeta/${payload.membershipToken}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "OTP inválido");
    } finally {
      setLoading(false);
    }
  };

  return (
    <OtpVerificationForm
      error={error}
      loading={loading}
      locale={locale}
      onSubmit={handleSubmit}
      testOtpCode={testOtpCode}
    />
  );
}
