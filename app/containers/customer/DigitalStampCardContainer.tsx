import { useRouter } from "next/router";
import { useState } from "react";

import { DigitalStampCard } from "@/components/customer/DigitalStampCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { useMembership } from "@/hooks/useMembership";

export function DigitalStampCardContainer() {
  const router = useRouter();
  const token = typeof router.query.token === "string" ? router.query.token : undefined;
  const [activityPagination, setActivityPagination] = useState({ page: 1, token: "" });
  const activityPage = activityPagination.token === token ? activityPagination.page : 1;
  const { data, error, isLoading } = useMembership(token, activityPage);

  if (isLoading || !token) return <LoadingState message="Cargando tarjeta..." />;
  if (error || !data) return <ErrorState message="No se pudo cargar tu tarjeta." />;

  return (
    <DigitalStampCard
      {...data}
      locale="es"
      onNextActivityPage={() => setActivityPagination({
        page: activityPage + 1,
        token: token ?? "",
      })}
      onPreviousActivityPage={() => setActivityPagination({
        page: Math.max(activityPage - 1, 1),
        token: token ?? "",
      })}
    />
  );
}
