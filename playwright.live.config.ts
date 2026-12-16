import { defineConfig } from "@playwright/test";

// Проверка готовой сборки, отдельная от быстрых проверок без учётных данных.
export default defineConfig({
  testDir: "tests/live",
  workers: 1,
  retries: 0,
  timeout: 100_000,
  expect: { timeout: 15_000 },
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3137",
    timezoneId: "Europe/Moscow",
    locale: "ru-RU",
    trace: "off",
    video: "off",
    screenshot: "off",
  },
});
