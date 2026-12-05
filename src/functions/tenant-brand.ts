import { components } from "@/services/openapi/mycelium-schema";
import { TenantTagTypes } from "@/types/TenantTagTypes";

type Tenant = components["schemas"]["Tenant"];

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}){1,2}$/;

export interface TenantBrand {
  /** Logo as a `data:image/...` URL */
  logo?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  /** The colors that are set, primary first */
  colors: string[];
}

function color(value: string | null | undefined): string | undefined {
  return value && HEX_COLOR.test(value) ? value : undefined;
}

/**
 * The visual identity registered for a namespace (its "brand" tag), or `null`
 * when it has none. Values are written by namespace owners, so only what is
 * safe to render is kept: hex colors and an inline image.
 */
export function tenantBrand(
  tenant: Pick<Tenant, "tags"> | null | undefined
): TenantBrand | null {
  const meta = tenant?.tags?.find(
    (tag) => tag.value === TenantTagTypes.Brand
  )?.meta;

  if (!meta) return null;

  const logo = meta.base64Logo?.startsWith("data:image/")
    ? meta.base64Logo
    : undefined;
  const primaryColor = color(meta.primaryColor);
  const secondaryColor = color(meta.secondaryColor);
  const accentColor = color(meta.accentColor);
  const colors = [primaryColor, secondaryColor, accentColor].filter(
    (value): value is string => !!value
  );

  if (!logo && colors.length === 0) return null;

  return { logo, primaryColor, secondaryColor, accentColor, colors };
}

/** Up to two initials of a namespace name, for when it has no logo. */
export function tenantInitials(name: string | null | undefined): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const second = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";

  return (first + second).toUpperCase();
}

/** Black or white, whichever reads better on the given hex color. */
export function readableOn(hex: string): "#000000" | "#ffffff" {
  const digits = hex.slice(1);
  const full =
    digits.length === 3 ? [...digits].map((d) => d + d).join("") : digits;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  const luminance = (0.299 * (r ?? 0) + 0.587 * (g ?? 0) + 0.114 * (b ?? 0)) / 255;

  return luminance > 0.6 ? "#000000" : "#ffffff";
}
