import { afterEach, expect, it, vi } from "vitest";
import { POST } from "../../app/api/specialty/route";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function run(query: string, content: string) {
  vi.stubEnv("CLOUDFLARE_API_TOKEN", "test");
  vi.stubEnv("CLOUDFLARE_ACCOUNT_ID", "a".repeat(32));
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content } }] })));
  return POST(new Request("http://localhost/api/specialty", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query }),
  }));
}

it("отсекает пустой ввод до обращения к модели", async () => {
  expect((await run(" ", "")).status).toBe(400);
  expect(fetch).not.toHaveBeenCalled();
});
it("принимает направление из каталога", async () => {
  expect(await (await run("Попугай", "Орнитолог")).json()).toEqual({ specialty: "Орнитолог" });
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining("/ai/v1/chat/completions"), expect.objectContaining({
    body: expect.stringContaining("@cf/meta/llama-3.3-70b-instruct-fp8-fast"),
  }));
});
it("отличает отказ от недопустимого ответа", async () => {
  const refusal = await run("???", "Отказ");
  expect(refusal.status).toBe(200);
  expect(await refusal.json()).toEqual({ specialty: null });
  expect((await run("???", "Вы записаны")).status).toBe(502);
});
