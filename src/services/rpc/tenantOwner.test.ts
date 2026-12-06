import { describe, it, expect, vi, beforeEach } from "vitest";
import { metaCreateAll, telegramSetConfig } from "./tenantOwner";

const getToken = vi.fn().mockResolvedValue("test-token");

function reply(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  getToken.mockClear();
});

describe("metaCreateAll", () => {
  it("saves one key at a time, never two requests in flight", async () => {
    let inFlight = 0;
    let maxInFlight = 0;
    const savedKeys: string[] = [];

    vi.mocked(fetch).mockImplementation(async (_url, init) => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 5));
      savedKeys.push(JSON.parse(String(init?.body)).params.key);
      inFlight -= 1;

      return reply({ jsonrpc: "2.0", id: 1, result: null });
    });

    const failed = await metaCreateAll(
      "tenant-01",
      [
        ["website_url", "https://example.com"],
        ["support_email", "support@example.com"],
        ["locale", "pt-br"],
      ],
      getToken
    );

    expect(failed).toBe(0);
    expect(maxInFlight).toBe(1);
    expect(savedKeys).toEqual(["website_url", "support_email", "locale"]);
  });

  it("skips empty values", async () => {
    vi.mocked(fetch).mockImplementation(async () =>
      reply({ jsonrpc: "2.0", id: 1, result: null })
    );

    await metaCreateAll(
      "tenant-01",
      [
        ["website_url", ""],
        ["locale", "es"],
      ],
      getToken
    );

    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("keeps saving after a failure and counts the failed keys", async () => {
    vi.mocked(fetch)
      .mockImplementationOnce(async () =>
        reply({
          jsonrpc: "2.0",
          id: 1,
          error: { code: -32000, message: "boom" },
        })
      )
      .mockImplementation(async () =>
        reply({ jsonrpc: "2.0", id: 1, result: null })
      );

    const failed = await metaCreateAll(
      "tenant-01",
      [
        ["website_url", "https://example.com"],
        ["locale", "es"],
      ],
      getToken
    );

    expect(failed).toBe(1);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe("telegramSetConfig", () => {
  it("sends the bot credentials with the tenant in the params", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      reply({ jsonrpc: "2.0", id: 1, result: null })
    );

    const params = {
      tenantId: "tenant-01",
      botToken: "bot-token",
      webhookSecret: "webhook-secret",
    };

    await telegramSetConfig(params, getToken);

    const body = JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body));
    expect(body.method).toBe("tenantOwner.telegram.setConfig");
    expect(body.params).toEqual(params);
  });
});
