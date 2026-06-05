import { useState } from "react";

import { CustomerDetailDialog } from "@/components/customers/CustomerDetailDialog";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { StampEditorContainer } from "@/containers/stamps/StampEditorContainer";
import { useCustomerDetail } from "@/hooks/useCustomerDetail";

export function CustomerDetailContainer({
  membershipId,
  onClose,
  primaryColor,
}: {
  membershipId: string;
  onClose: () => void;
  primaryColor?: string;
}) {
  const [activityPagination, setActivityPagination] = useState({ membershipId, page: 1 });
  const activityPage = activityPagination.membershipId === membershipId ? activityPagination.page : 1;
  const { data, error, isLoading } = useCustomerDetail(membershipId, activityPage);

  if (isLoading) return <LoadingState message="Cargando cliente..." />;
  if (error || !data) return <ErrorState message="No se pudo cargar el cliente." />;
  const customer = data.customer;
  return (
    <CustomerDetailDialog
      customer={customer}
      editor={<StampEditorContainer membership={customer} primaryColor={primaryColor} />}
      onClose={onClose}
      onNextPage={() => setActivityPagination({ membershipId, page: activityPage + 1 })}
      onPreviousPage={() => setActivityPagination({ membershipId, page: Math.max(activityPage - 1, 1) })}
    />
  );
}
