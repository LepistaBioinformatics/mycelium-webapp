import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { components } from "@/services/openapi/mycelium-schema";
import {
  TENANT_SETUP_STEPS,
  tenantSetupProgress,
  TenantSetupStep,
} from "@/functions/tenant-setup-progress";
import { cn } from "@/lib/utils";
import { ActiveTab } from "./active-tab";

type Tenant = components["schemas"]["Tenant"];

const BASE = "screens.Dashboard.Tenants.AdvancedManagement.journey";

// Where each step is done
const STEP_TABS: Record<TenantSetupStep, ActiveTab> = {
  notifications: ActiveTab.Notifications,
  brand: ActiveTab.Brand,
  legal: ActiveTab.LegalInformation,
  management: ActiveTab.Managers,
};

interface Props {
  tenant: Tenant;
  onNavigate: (tab: ActiveTab) => void;
}

/**
 * The basic setup of a namespace as a short checklist at the foot of the
 * namespace's main card: each step opens the tab where it is done. Shown
 * until the four steps are complete.
 */
export default function SetupJourney({ tenant, onNavigate }: Props) {
  const { t } = useTranslation();
  const progress = tenantSetupProgress(tenant);

  if (progress.isComplete) return null;

  return (
    <section
      aria-label={t(`${BASE}.title`)}
      className="mt-4 flex w-full flex-col gap-1.5 border-t border-border pt-3"
    >
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="text-xs font-medium text-foreground">
          {t(`${BASE}.title`)}
        </span>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={progress.total}
          aria-valuenow={progress.done}
          className="h-1 w-14 overflow-hidden rounded-full bg-foreground/10"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500 dark:bg-brand-300"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          {t(`${BASE}.progress`, {
            done: progress.done,
            total: progress.total,
          })}
        </span>
      </div>

      <ol className="flex flex-wrap items-center gap-1">
        {TENANT_SETUP_STEPS.map((step, index) => {
          const done = progress.steps[step];
          const isNext = progress.next === step;

          return (
            <li key={step}>
              <button
                type="button"
                data-cy={`tenant-journey-${step}`}
                aria-current={isNext ? "step" : undefined}
                title={
                  done ? t(`${BASE}.done`) : t(`${BASE}.steps.${step}.hint`)
                }
                onClick={() => onNavigate(STEP_TABS[step])}
                className={cn(
                  "flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2.5 text-xs outline-none transition-colors",
                  "focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  isNext
                    ? "bg-muted text-foreground dark:bg-surface-800"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground dark:hover:bg-surface-800/60"
                )}
              >
                <span
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-full font-mono text-[10px]",
                    done
                      ? "text-green-700 dark:text-green-300"
                      : isNext
                        ? "bg-primary text-primary-foreground"
                        : "bg-foreground/10"
                  )}
                >
                  {done ? <Check aria-hidden className="size-3.5" /> : index + 1}
                </span>
                {t(`${BASE}.steps.${step}.title`)}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
