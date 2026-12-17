import { expect, it } from "vitest";
import { GET } from "../../app/api/health/route";

it("возвращает успешный ответ проверки сервера", async () => {
  const response = await GET();
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ ok: true, layer: "server" });
});
