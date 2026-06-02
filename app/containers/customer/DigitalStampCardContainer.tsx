import { useRouter } from "next/router";

import { DigitalStampCard } from "@/components/customer/DigitalStampCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { useMembership } from "@/hooks/useMembership";

export function DigitalStampCardContainer() {
  const router = useRouter();
  const token = typeof router.query.token === "string" ? router.query.token : undefined;
  const { data, error, isLoading } = useMembership(token);

  if (isLoading || !token) return <LoadingState message="Cargando tarjeta..." />;
  if (error || !data) return <ErrorState message="No se pudo cargar tu tarjeta." />;

  return <DigitalStampCard {...data} locale="es" />;
}
