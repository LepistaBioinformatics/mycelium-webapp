import {
  readableOn,
  TenantBrand,
  tenantInitials,
} from "@/functions/tenant-brand";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: "size-7 rounded-md text-[10px]",
  md: "size-10 rounded-lg text-sm",
  lg: "size-16 rounded-xl text-xl",
};

interface MarkProps {
  name?: string | null;
  brand: TenantBrand | null;
  size?: keyof typeof SIZES;
  className?: string;
}

/**
 * The face of a namespace in lists and headers: its logo, or its initials on
 * its primary color, or plain initials when it has no brand at all. Purely
 * decorative: the name is always written next to it.
 */
export default function TenantMark({
  name,
  brand,
  size = "md",
  className,
}: MarkProps) {
  const base = cn(
    "flex shrink-0 items-center justify-center overflow-hidden",
    SIZES[size],
    className
  );

  if (brand?.logo) {
    return (
      <span
        aria-hidden
        data-cy="tenant-mark"
        className={cn(base, "border border-border bg-white")}
      >
        <img src={brand.logo} alt="" className="size-full object-contain" />
      </span>
    );
  }

  const background = brand?.primaryColor;

  return (
    <span
      aria-hidden
      data-cy="tenant-mark"
      className={cn(
        base,
        "font-display font-semibold",
        !background && "bg-muted text-muted-foreground dark:bg-surface-800"
      )}
      style={
        background
          ? { backgroundColor: background, color: readableOn(background) }
          : undefined
      }
    >
      {tenantInitials(name)}
    </span>
  );
}

/** A thin band with the namespace's brand colors, in equal parts. */
export function TenantColors({
  brand,
  className,
}: {
  brand: TenantBrand | null;
  className?: string;
}) {
  if (!brand || brand.colors.length === 0) return null;

  return (
    <span
      aria-hidden
      data-cy="tenant-colors"
      className={cn("flex h-1 overflow-hidden rounded-full", className)}
    >
      {brand.colors.map((color, index) => (
        <span
          key={`${color}-${index}`}
          className="flex-1"
          style={{ backgroundColor: color }}
        />
      ))}
    </span>
  );
}
