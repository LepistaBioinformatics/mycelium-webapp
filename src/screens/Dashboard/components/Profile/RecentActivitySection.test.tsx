import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { SWRConfig } from "swr";
import { components } from "@/services/openapi/mycelium-schema";
import { loginActivityList } from "@/services/rpc/beginners";
import RecentActivitySection from "./RecentActivitySection";

type LoginActivityEntry = components["schemas"]["LoginActivityEntry"];

const PREFIX = "screens.Dashboard.Profile.RecentActivitySection";

vi.mock("@/hooks/use-profile", () => ({
  default: () => ({ getAccessTokenSilently: async () => "token" }),
}));

vi.mock("@/services/rpc/beginners", () => ({
  loginActivityList: vi.fn(),
}));

// Keys come back as-is (plus interpolated values), so assertions do not
// depend on the English copy.
vi.mock("react-i18next", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-i18next")>()),
  useTranslation: () => ({
    t: (key: string, values?: Record<string, unknown>) =>
      values ? `${key} ${JSON.stringify(values)}` : key,
    i18n: { language: "en" },
  }),
}));

const entry = (overrides: Partial<LoginActivityEntry> = {}): LoginActivityEntry => ({
  createdAt: "2026-11-30T00:45:11Z",
  channel: "hostedLogin",
  browser: "firefox",
  os: "linux",
  ip: "81.2.69.142",
  location: { countryCode: "GB", city: "London" },
  isNewDevice: false,
  ...overrides,
});

function wrapper({ children }: { children: ReactNode }) {
  return createElement(
    SWRConfig,
    {
      value: {
        provider: () => new Map(),
        dedupingInterval: 0,
        shouldRetryOnError: false,
      },
    },
    children
  );
}

describe("RecentActivitySection", () => {
  beforeEach(() => {
    vi.mocked(loginActivityList).mockReset();
  });

  it("renders the records with labels, location and the new-device badge", async () => {
    vi.mocked(loginActivityList).mockResolvedValueOnce({
      count: 2,
      skip: 0,
      size: 10,
      records: [
        entry({ isNewDevice: true }),
        entry({
          createdAt: "2026-11-29T10:00:00Z",
          browser: "edge",
          os: "windows",
          ip: null,
          location: null,
          channel: "telegram",
        }),
      ],
    });

    render(createElement(RecentActivitySection), { wrapper });

    expect(await screen.findByText("81.2.69.142")).toBeInTheDocument();
    expect(screen.getByText("London, United Kingdom")).toBeInTheDocument();
    expect(
      screen.getByText(`${PREFIX}.device {"browser":"Firefox","os":"Linux"}`)
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        `${PREFIX}.device {"browser":"Microsoft Edge","os":"Windows"}`
      )
    ).toBeInTheDocument();
    expect(screen.getAllByText(`${PREFIX}.newDevice`)).toHaveLength(1);
    expect(screen.getByText(`${PREFIX}.channel.telegram`)).toBeInTheDocument();
    expect(screen.getByText(`${PREFIX}.channel.hostedLogin`)).toBeInTheDocument();

    expect(loginActivityList).toHaveBeenCalledWith(
      { page: 1, pageSize: 10 },
      expect.any(Function)
    );
  });

  it("asks for the next page when loading more", async () => {
    const list = vi.mocked(loginActivityList);
    // Loading more also revalidates the first page, so answer by page number.
    list.mockImplementation(async ({ page }) =>
      page === 1
        ? {
            count: 11,
            skip: 0,
            size: 10,
            records: Array.from({ length: 10 }, (_, i) =>
              entry({ createdAt: `2026-11-${String(i + 10)}T00:00:00Z` })
            ),
          }
        : {
            count: 11,
            skip: 10,
            size: 10,
            records: [entry({ ip: "203.0.113.9" })],
          }
    );

    render(createElement(RecentActivitySection), { wrapper });

    fireEvent.click(await screen.findByText("components.LoadMore.button"));

    expect(await screen.findByText("203.0.113.9")).toBeInTheDocument();
    expect(list).toHaveBeenCalledWith(
      { page: 2, pageSize: 10 },
      expect.any(Function)
    );
  });

  it("shows the empty state when the RPC result is null", async () => {
    vi.mocked(loginActivityList).mockResolvedValueOnce(null);

    render(createElement(RecentActivitySection), { wrapper });

    expect(await screen.findByText(`${PREFIX}.empty`)).toBeInTheDocument();
    expect(screen.queryByText(`${PREFIX}.loadError`)).not.toBeInTheDocument();
  });

  it("shows the error state when the RPC fails", async () => {
    vi.mocked(loginActivityList).mockRejectedValueOnce(new Error("boom"));

    render(createElement(RecentActivitySection), { wrapper });

    expect(await screen.findByText(`${PREFIX}.loadError`)).toBeInTheDocument();
    expect(screen.queryByText(`${PREFIX}.empty`)).not.toBeInTheDocument();
  });
});
