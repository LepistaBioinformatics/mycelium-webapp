import useSWR from "swr";
import useProfile from "./use-profile";
import useSuspenseError from "./use-suspense-error";
import { TenantStatus } from "@/types/TenantStatus";
import { tenantsGetPublicInfo } from "@/services/rpc/beginners";
import { components } from "@/services/openapi/mycelium-schema";

type Tenant = components["schemas"]["Tenant"];

interface Props {
  tenantId?: string | null;
}

/**
 * The public details of a tenant, through the JSON-RPC method
 * `beginners.tenants.getPublicInfo`.
 */
export default function useTenantDetails({ tenantId }: Props) {
  const { getAccessTokenSilently } = useProfile();

  const { dispatchInfo } = useSuspenseError();

  const {
    data: tenantStatus,
    isLoading,
    error,
    mutate,
  } = useSWR<TenantStatus>(
    // Tuple key so SWR can distinguish it from other callers
    tenantId ? ["rpc", "beginners.tenants.getPublicInfo", tenantId] : null,
    async ([, , id]: [string, string, string]) => {
      const tenant: Tenant = await tenantsGetPublicInfo(
        { tenantId: id },
        getAccessTokenSilently
      );

      dispatchInfo(`Tenant loaded: ${tenant.name}`);

      return { active: tenant };
    },
    {
      revalidateOnMount: true,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      revalidateIfStale: false,
      refreshInterval: 1000 * 60 * 5, // 5 minutes
    }
  );

  return { tenantStatus, isLoading, error, mutate };
}
