import { describe, it, expect } from "vitest";
import {
  browserLabel,
  channelLabel,
  countryName,
  locationLabel,
  osLabel,
  toLocaleTag,
} from "./login-activity-labels";

const t = (key: string) => `t:${key.split(".").slice(-2).join(".")}`;

describe("browserLabel", () => {
  it.each([
    ["edge", "Microsoft Edge"],
    ["opera", "Opera"],
    ["samsung-internet", "Samsung Internet"],
    ["firefox", "Firefox"],
    ["chrome", "Chrome"],
    ["safari", "Safari"],
  ] as const)("maps %s to %s", (family, label) => {
    expect(browserLabel(family, t)).toBe(label);
  });

  it("translates other and unknown", () => {
    expect(browserLabel("other", t)).toBe("t:RecentActivitySection.other");
    expect(browserLabel("unknown", t)).toBe("t:RecentActivitySection.unknown");
  });
});

describe("osLabel", () => {
  it.each([
    ["windows", "Windows"],
    ["macos", "macOS"],
    ["ios", "iOS"],
    ["android", "Android"],
    ["linux", "Linux"],
    ["chromeos", "ChromeOS"],
  ] as const)("maps %s to %s", (family, label) => {
    expect(osLabel(family, t)).toBe(label);
  });

  it("translates other and unknown", () => {
    expect(osLabel("other", t)).toBe("t:RecentActivitySection.other");
    expect(osLabel("unknown", t)).toBe("t:RecentActivitySection.unknown");
  });
});

describe("channelLabel", () => {
  it("translates every channel", () => {
    expect(channelLabel("hostedLogin", t)).toBe("t:channel.hostedLogin");
    expect(channelLabel("telegram", t)).toBe("t:channel.telegram");
    expect(channelLabel("federationLink", t)).toBe("t:channel.federationLink");
  });
});

describe("toLocaleTag", () => {
  it("turns the app's ptBr into a BCP 47 tag", () => {
    expect(toLocaleTag("ptBr")).toBe("pt-BR");
    expect(toLocaleTag("en")).toBe("en");
    expect(toLocaleTag(undefined)).toBeUndefined();
  });
});

describe("countryName / locationLabel", () => {
  it("names the country in the given locale", () => {
    expect(countryName("GB", "en")).toBe("United Kingdom");
    expect(countryName("BR", "pt-BR")).toBe("Brasil");
  });

  it("falls back to the code when Intl cannot name it", () => {
    expect(countryName("not a code", "en")).toBe("not a code");
  });

  it("joins city and country, or shows the country alone", () => {
    expect(locationLabel({ countryCode: "GB", city: "London" }, "en")).toBe(
      "London, United Kingdom"
    );
    expect(locationLabel({ countryCode: "GB", city: null }, "en")).toBe(
      "United Kingdom"
    );
    expect(locationLabel(null, "en")).toBeNull();
  });
});
