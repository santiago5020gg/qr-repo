import { DashboardContainer } from "@/containers/dashboard/DashboardContainer";
import { OwnerShellContainer } from "@/containers/layout/OwnerShellContainer";

export default function DashboardRoute() {
  return <OwnerShellContainer><DashboardContainer /></OwnerShellContainer>;
}
