import { tenantBrand, TenantBrand } from "@/functions/tenant-brand";
import useProfile from "@/hooks/use-profile";
import { tenantsGetPublicInfo } from "@/services/rpc/beginners";
import useSWR from "swr";

/**
 * A tenant's brand by id, for places that only know the id (the profile's
 * ownership list). Shares the cache key of `useTenantName` and
 * `useTenantDetails`, so a tenant already loaded elsewhere is not fetched
 * again.
 */
export default function useTenantBrand(
  tenantId?: string | null
): TenantBrand | null {
  const { getAccessTokenSilently } = useProfile();

  const { data } = useSWR(
    tenantId ? ["rpc", "beginners.tenants.getPublicInfo", tenantId] : null,
    ([, , id]: [string, string, string]) =>
      tenantsGetPublicInfo({ tenantId: id }, getAccessTokenSilently).then(
        (tenant) => ({ active: tenant })
      ),
    { revalidateOnFocus: false, revalidateIfStale: false }
  );

  return tenantBrand(data?.active);
}
