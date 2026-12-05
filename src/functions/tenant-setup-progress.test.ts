import { describe, expect, it } from "vitest";
import { components } from "@/services/openapi/mycelium-schema";
import { TenantTagTypes } from "@/types/TenantTagTypes";
import { tenantSetupProgress } from "./tenant-setup-progress";

type Tenant = components["schemas"]["Tenant"];

function tenant(overrides: Partial<Tenant> = {}): Tenant {
  return {
    name: "Namespace 01",
    description: null,
    owners: { ids: [] },
    created: "2026-11-01T10:00:00-03:00",
    ...overrides,
  } as Tenant;
}

describe("tenantSetupProgress", () => {
  it("starts with nothing done and notifications next", () => {
    const progress = tenantSetupProgress(tenant());

    expect(progress.steps).toEqual({
      notifications: false,
      brand: false,
      legal: false,
      management: false,
    });
    expect(progress.next).toBe("notifications");
    expect(progress.done).toBe(0);
    expect(progress.total).toBe(4);
    expect(progress.percent).toBe(0);
    expect(progress.isComplete).toBe(false);
  });

  it("needs every required key of a form before the step counts", () => {
    const partial = tenantSetupProgress(
      tenant({ meta: { support_email: "help@example.com" } })
    );
    const full = tenantSetupProgress(
      tenant({ meta: { support_email: "help@example.com", locale: "en" } })
    );

    expect(partial.steps.notifications).toBe(false);
    expect(full.steps.notifications).toBe(true);
    expect(full.next).toBe("brand");
  });

  it("counts legal information from its essential fields only", () => {
    const progress = tenantSetupProgress(
      tenant({
        meta: {
          legal_name: "Acme Ltd",
          federal_revenue_register: "00.000.000/0001-00",
          country: "BR",
        },
      })
    );

    expect(progress.steps.legal).toBe(true);
  });

  it("sees the brand tag and the management account", () => {
    const progress = tenantSetupProgress(
      tenant({
        tags: [{ id: "1", value: TenantTagTypes.Brand, meta: null }],
        manager: {
          record: { id: "2", name: "Management" },
        } as Tenant["manager"],
      })
    );

    expect(progress.steps.brand).toBe(true);
    expect(progress.steps.management).toBe(true);
    expect(progress.next).toBe("notifications");
    expect(progress.percent).toBe(50);
  });

  it("does not take a bare manager id for a management account", () => {
    const progress = tenantSetupProgress(
      tenant({ manager: { id: "2" } as Tenant["manager"] })
    );

    expect(progress.steps.management).toBe(false);
  });

  it("is complete when the four steps are done", () => {
    const progress = tenantSetupProgress(
      tenant({
        meta: {
          support_email: "help@example.com",
          locale: "en",
          legal_name: "Acme Ltd",
          federal_revenue_register: "00.000.000/0001-00",
          country: "BR",
        },
        tags: [{ id: "1", value: TenantTagTypes.Brand, meta: null }],
        manager: {
          record: { id: "2", name: "Management" },
        } as Tenant["manager"],
      })
    );

    expect(progress.isComplete).toBe(true);
    expect(progress.next).toBeNull();
    expect(progress.percent).toBe(100);
  });
});
