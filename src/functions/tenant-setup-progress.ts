import { components } from "@/services/openapi/mycelium-schema";
import { TenantTagTypes } from "@/types/TenantTagTypes";

type Tenant = components["schemas"]["Tenant"];

export type TenantSetupStep = "notifications" | "brand" | "legal" | "management";

export const TENANT_SETUP_STEPS: TenantSetupStep[] = [
  "notifications",
  "brand",
  "legal",
  "management",
];

// What each form must hold for its step to count. The forms have more
// fields; these are the ones a namespace cannot do without.
const NOTIFICATION_KEYS = ["support_email", "locale"];
const LEGAL_KEYS = ["legal_name", "federal_revenue_register", "country"];

export interface TenantSetupProgress {
  steps: Record<TenantSetupStep, boolean>;
  /** First step still to do, in order; `null` once everything is done. */
  next: TenantSetupStep | null;
  done: number;
  total: number;
  isComplete: boolean;
  percent: number;
}

/** How far a namespace is through its basic setup. */
export function tenantSetupProgress(tenant: Tenant): TenantSetupProgress {
  const meta = (tenant.meta ?? {}) as Record<string, string>;
  const filled = (keys: string[]) => keys.every((key) => !!meta[key]);

  const steps: Record<TenantSetupStep, boolean> = {
    notifications: filled(NOTIFICATION_KEYS),
    brand:
      tenant.tags?.some((tag) => tag.value === TenantTagTypes.Brand) ?? false,
    legal: filled(LEGAL_KEYS),
    management:
      !!tenant.manager &&
      typeof tenant.manager === "object" &&
      "record" in tenant.manager,
  };

  const done = TENANT_SETUP_STEPS.filter((step) => steps[step]).length;
  const total = TENANT_SETUP_STEPS.length;

  return {
    steps,
    next: TENANT_SETUP_STEPS.find((step) => !steps[step]) ?? null,
    done,
    total,
    isComplete: done === total,
    percent: Math.round((done / total) * 100),
  };
}
