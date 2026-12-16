import { test, expect, type Page, type Response } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import nextEnv from "@next/env";

type Account = { role: string; email: string; password: string };
function account(role: string): Account {
  const users: Account[] = JSON.parse(
    readFileSync(
      process.env.EXOVET_TEST_ACCOUNTS || "../../ExoVet-logins.json",
      "utf8",
    ),
  );
  const user = users.find((u) => u.role === role);
  if (!user) throw Error("Нужен учебный аккаунт " + role);
  return user;
}
async function login(page: Page, user: Account) {
  await page.getByLabel("Электронная почта").fill(user.email);
  await page.getByLabel("Пароль").fill(user.password);
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(
    page.getByText(user.role === "doctor" ? "Расписание врача" : /· Владелец/),
  ).toBeVisible();
}
const visitResponse = (method: string) => (r: Response) =>
  new URL(r.url()).pathname === "/rest/v1/appointments" &&
  r.request().method() === method;

test("приём от создания и переноса до расписания врача и удаления", async ({
  page,
}) => {
  nextEnv.loadEnvConfig(process.cwd());
  const owner = account("owner"),
    doctor = account("doctor");
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const session = await db.auth.signInWithPassword({
    email: owner.email,
    password: owner.password,
  });
  if (session.error) throw Error("Не удалось открыть тестовую сессию");
  let id: string | undefined;
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const logout = async () => {
    await click("Выйти");
    await expect(page.getByLabel("Пароль")).toBeVisible();
  };
  const date = new Date(
    Date.now() + (15 + Math.floor(Math.random() * 80)) * 86400000,
  )
    .toISOString()
    .slice(0, 10);
  const slot = (time: string) => date + "T" + time;
  const card = (time: string) =>
    page
      .locator("article")
      .filter({ hasText: "Бублик" })
      .filter({ hasText: time })
      .filter({
        hasText: new Date(slot(time) + "+03:00").toLocaleDateString("ru-RU", {
          dateStyle: "long",
          timeZone: "Europe/Moscow",
        }),
      });
  const time = page.locator('input[name="time"]').first();
  let posts = 0;
  page.on("request", (r) => {
    if (
      r.method() === "POST" &&
      new URL(r.url()).pathname === "/rest/v1/appointments"
    )
      posts++;
  });
  page.on("dialog", (dialog) => dialog.accept());
  try {
    await page.goto("/appointments");
    await login(page, owner);
    await page
      .locator('select[name="pet"]')
      .selectOption({ label: "Бублик · Геккон" });
    await page
      .locator('select[name="doctor"]')
      .selectOption({ label: "Анна Соколова · Герпетолог" });
    await time.fill("2020-01-01T14:00");
    await click("Записаться");
    await expect(page.locator("main").getByRole("alert")).toContainText(
      "будущем",
    );
    expect(posts).toBe(0);
    await time.fill(slot("14:00"));
    const created = page.waitForResponse(visitResponse("POST"));
    await click("Записаться");
    const response = await created;
    expect(response.status()).toBe(201);
    id = (await response.json()).id;
    expect(id).toBeTruthy();
    await expect(card("14:00")).toContainText("Анна Соколова");
    await page.reload();
    await expect(card("14:00")).toContainText("Назначен");
    await page
      .locator('select[name="pet"]')
      .selectOption({ label: "Бублик · Геккон" });
    await time.fill(slot("14:00"));
    const conflict = page.waitForResponse(visitResponse("POST"));
    await click("Записаться");
    expect((await conflict).status()).toBe(409);
    await expect(page.locator("main").getByRole("alert")).toContainText(
      "уже занято",
    );
    await expect(card("14:00")).toHaveCount(1);
    await card("14:00").getByText("Перенести").click();
    await card("14:00").locator("input").fill(slot("15:00"));
    const moved = page.waitForResponse(visitResponse("PATCH"));
    await click("Сохранить время");
    expect((await (await moved).json()).id).toBe(id);
    await expect(card("15:00")).toBeVisible();
    await page.reload();
    await expect(card("15:00")).toBeVisible();
    await expect(card("14:00")).toHaveCount(0);
    await logout();
    await login(page, doctor);
    await expect(card("15:00")).toContainText("Назначен");
    await expect(
      page.getByRole("button", { name: /Перенести|Отменить приём/ }),
    ).toHaveCount(0);
    await logout();
    await login(page, owner);
    await card("15:00").getByText("Отменить приём").click();
    await expect(card("15:00")).toContainText("Отменён");
    await card("15:00").getByText("Удалить запись").click();
    await expect(page.getByRole("status")).toContainText("Запись удалена");
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Записаться" }),
    ).toBeVisible();
    await expect(card("15:00")).toHaveCount(0);
    const result = await db.from("appointments").select("id").eq("id", id!);
    expect(result.data).toEqual([]);
    id = undefined;
    await logout();
  } finally {
    if (id) {
      await db
        .from("appointments")
        .update({ status: "cancelled" })
        .eq("id", id)
        .eq("status", "scheduled");
      const cleanup = await db
        .from("appointments")
        .delete()
        .eq("id", id)
        .eq("status", "cancelled");
      if (cleanup.error) throw Error("Проверьте удаление тестовой записи");
    }
    await db.auth.signOut({ scope: "local" });
  }
});
