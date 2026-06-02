import { CustomerDetailDialog } from "@/components/customers/CustomerDetailDialog";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { StampEditorContainer } from "@/containers/stamps/StampEditorContainer";
import { useCustomerDetail } from "@/hooks/useCustomerDetail";

export function CustomerDetailContainer({ membershipId, onClose }: { membershipId: string; onClose: () => void }) {
  const { data, error, isLoading } = useCustomerDetail(membershipId);
  if (isLoading) return <LoadingState message="Cargando cliente..." />;
  if (error || !data) return <ErrorState message="No se pudo cargar el cliente." />;
  const customer = data.customer;
  return (
    <CustomerDetailDialog
      customer={customer}
      editor={<StampEditorContainer membership={customer} />}
      onClose={onClose}
    />
  );
}
