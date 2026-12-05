import { describe, expect, it } from "vitest";
import { TenantTagTypes } from "@/types/TenantTagTypes";
import { readableOn, tenantBrand, tenantInitials } from "./tenant-brand";

const LOGO = "data:image/webp;base64,AAAA";

function withBrand(meta: Record<string, string>) {
  return { tags: [{ id: "1", value: TenantTagTypes.Brand, meta }] };
}

describe("tenantBrand", () => {
  it("is null without a brand tag", () => {
    expect(tenantBrand(null)).toBeNull();
    expect(tenantBrand({ tags: [] })).toBeNull();
    expect(
      tenantBrand({ tags: [{ id: "1", value: "other", meta: {} }] })
    ).toBeNull();
  });

  it("reads the logo and the colors, primary first", () => {
    expect(
      tenantBrand(
        withBrand({
          base64Logo: LOGO,
          accentColor: "#0f0",
          primaryColor: "#7B49A0",
        })
      )
    ).toEqual({
      logo: LOGO,
      primaryColor: "#7B49A0",
      secondaryColor: undefined,
      accentColor: "#0f0",
      colors: ["#7B49A0", "#0f0"],
    });
  });

  it("drops anything that is not a hex color or an inline image", () => {
    expect(
      tenantBrand(
        withBrand({
          base64Logo: "https://example.com/logo.png",
          primaryColor: "red; background: url(x)",
          secondaryColor: "#12345",
        })
      )
    ).toBeNull();
  });

  it("keeps a brand that only has a logo", () => {
    expect(tenantBrand(withBrand({ base64Logo: LOGO }))?.colors).toEqual([]);
  });
});

describe("tenantInitials", () => {
  it("takes the first and last word", () => {
    expect(tenantInitials("Acme Research Labs")).toBe("AL");
    expect(tenantInitials("  acme ")).toBe("A");
    expect(tenantInitials(undefined)).toBe("");
  });
});

describe("readableOn", () => {
  it("picks the text color by how light the background is", () => {
    expect(readableOn("#ffffff")).toBe("#000000");
    expect(readableOn("#FFE066")).toBe("#000000");
    expect(readableOn("#512d6e")).toBe("#ffffff");
    expect(readableOn("#000")).toBe("#ffffff");
  });
});
