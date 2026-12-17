import { afterEach, expect, it, vi } from "vitest";
import { GET } from "../../app/api/health/route";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it.each([
  ["production", "?check=kt4", 200],
  ["preview", "", 200],
  ["development", "?check=kt4", 200],
  ["preview", "?check=kt4", 503],
] as const)("health %s %s returns %i", async (env, query, status) => {
  vi.stubEnv("VERCEL_ENV", env);
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const response = await GET(new Request("https://example.test/api/health" + query));
  expect(response.status).toBe(status);
  expect((await response.json()).ok).toBe(status === 200);
  if (status === 503) {
    expect(log).toHaveBeenCalledWith(expect.stringContaining("EXOVET_KT4_HEALTH_FAILURE /api/health"));
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  } else {
    expect(log).not.toHaveBeenCalled();
  }
});
