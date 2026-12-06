/** Gateway URL without a trailing slash; empty means the page's own origin. */
export function resolveApiUrl(value: string | undefined): string {
  return (value ?? "").trim().replace(/\/+$/, "");
}

export const MYCELIUM_API_URL = resolveApiUrl(
  import.meta.env.VITE_MYCELIUM_API_URL
);
