import { components } from "@/services/openapi/mycelium-schema";
import { Eye, PenLine } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

type Permission = components["schemas"]["Permission"];

/**
 * A read (green) / write (amber) permission mark: icon and label only, with no
 * border or fill of its own, so it sits inside pills and rows without nesting
 * a box in a box.
 */
export default function PermissionBadge({
  permission,
  className,
}: {
  permission: Permission;
  className?: string;
}) {
  const { t } = useTranslation();
  const isWrite = permission === "write";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wide",
        isWrite
          ? "text-amber-700 dark:text-amber-300"
          : "text-green-700 dark:text-green-300",
        className
      )}
    >
      {isWrite ? <PenLine className="size-3" /> : <Eye className="size-3" />}
      {t(
        `screens.Dashboard.GuestRoles.GuestRoleSelector.permissions.${isWrite ? "write" : "read"}`
      )}
    </span>
  );
}
