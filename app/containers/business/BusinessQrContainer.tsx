import { useEffect, useState } from "react";

import { BusinessQrCard } from "@/components/business/BusinessQrCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { useBusiness } from "@/hooks/useBusiness";
import { buildBusinessRegistrationUrl, createQrPngDataUrl } from "@/lib/qr";

export function BusinessQrContainer() {
  const { data, error, isLoading } = useBusiness();
  const [downloadUrl, setDownloadUrl] = useState<string>();
  const business = data?.business;
  const qrValue = business
    ? buildBusinessRegistrationUrl(business.registrationToken)
    : undefined;

  useEffect(() => {
    if (!qrValue) return;
    void createQrPngDataUrl(qrValue, business?.logoUrl, business?.primaryColor).then(setDownloadUrl);
  }, [business?.logoUrl, business?.primaryColor, qrValue]);

  if (isLoading) return <LoadingState message="Cargando QR..." />;
  if (error || !business || !qrValue) {
    return <ErrorState message="No se pudo cargar el QR del negocio." />;
  }

  return (
    <BusinessQrCard
      businessName={business.name}
      downloadUrl={downloadUrl}
      logoUrl={business.logoUrl}
      primaryColor={business.primaryColor}
      qrValue={qrValue}
    />
  );
}
