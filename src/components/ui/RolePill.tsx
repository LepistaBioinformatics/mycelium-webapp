import { components } from "@/services/openapi/mycelium-schema";
import { BadgeCheck, Clock } from "lucide-react";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { cn } from "@/lib/utils";
import PermissionBadge from "./PermissionBadge";

type Permission = components["schemas"]["Permission"];

/** The single soft surface every role pill sits on: no border, no nested box. */
export const rolePillStyles =
  "inline-flex items-center gap-2 rounded-full bg-muted px-2.5 py-1 text-xs dark:bg-surface-800";

interface Props {
  role: ReactNode;
  permission: Permission;
  /** Omit when the verification state is not known in this context. */
  verified?: boolean;
  /** Where a pending role is accepted; makes the pending state a link. */
  pendingHref?: string;
  title?: string;
  className?: string;
}

/** A role with its permission and, when known, its verification state. */
export default function RolePill({
  role,
  permission,
  verified,
  pendingHref,
  title,
  className,
}: Props) {
  return (
    <span title={title} className={cn(rolePillStyles, className)}>
      <span className="font-mono text-foreground">{role}</span>
      <PermissionBadge permission={permission} />
      {verified !== undefined && (
        <VerificationState verified={verified} pendingHref={pendingHref} />
      )}
    </span>
  );
}

const STATE_STYLES = "inline-flex items-center gap-1";

/** Verified (green) or pending (amber), always shown as icon plus label. */
export function VerificationState({
  verified,
  pendingHref,
}: {
  verified: boolean;
  pendingHref?: string;
}) {
  const { t } = useTranslation();

  if (verified) {
    return (
      <span className={cn(STATE_STYLES, "text-green-700 dark:text-green-300")}>
        <BadgeCheck className="size-3.5" />
        {t("components.RolePill.verified")}
      </span>
    );
  }

  const pending = (
    <>
      <Clock className="size-3.5" />
      {t("components.RolePill.pending")}
    </>
  );
  const styles = cn(STATE_STYLES, "text-amber-700 dark:text-amber-300");

  if (!pendingHref) return <span className={styles}>{pending}</span>;

  return (
    <Link
      to={pendingHref}
      title={t("components.RolePill.acceptInvitation")}
      onClick={(event) => event.stopPropagation()}
      className={cn(styles, "rounded-sm hover:underline")}
    >
      {pending}
    </Link>
  );
}
