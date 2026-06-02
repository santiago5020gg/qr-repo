import { CustomersContainer } from "@/containers/customers/CustomersContainer";
import { OwnerShellContainer } from "@/containers/layout/OwnerShellContainer";

export default function CustomersRoute() {
  return <OwnerShellContainer><CustomersContainer /></OwnerShellContainer>;
}
