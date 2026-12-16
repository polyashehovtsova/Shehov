import { expect, test } from "vitest";
import { futureTime, visitError } from "@/lib/appointments";
test("запись только в будущем с точностью до минуты", () => {
  const now = Date.parse("2026-12-16T10:00Z");
  expect(futureTime("2026-12-16T13:01+03:00", now)).toBe(
    "2026-12-16T10:01:00.000Z",
  );
  for (const t of [
    "",
    "invalid",
    "2026-12-16T10:00Z",
    "2026-12-16T09:59Z",
    "2026-12-16T10:01:01Z",
  ])
    expect(futureTime(t, now)).toBeNull();
});
test("пользователь получает подсказку без технических сообщений", () => {
  expect(visitError("23505")).toContain("занято");
  expect(visitError("PGRST116")).toContain("Обновите");
  expect(visitError("raw")).not.toContain("raw");
});
