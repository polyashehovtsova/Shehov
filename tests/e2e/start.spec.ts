import { expect, test } from "@playwright/test";

test("владелец видит врачей и может фильтровать каталог", async ({ page }) => {
  await page.goto("/doctors");
  await expect(page.getByRole("heading", { name: "Поиск врача" })).toBeVisible();

  const doctors = page.getByRole("listitem");
  const specialty = page.getByLabel("Специализация");
  await expect(doctors).toHaveCount(3);

  await specialty.selectOption("Орнитолог");
  await expect(doctors).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Мария Белова" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Найдено: 1");

  await specialty.selectOption({ label: "Все специалисты" });
  await expect(doctors).toHaveCount(3);
});

test("серверный маршрут доступен без ключей", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ ok: true });
});
