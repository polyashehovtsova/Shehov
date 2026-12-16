import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";

test("при переводе часов нельзя незаметно сдвинуть приём на час", () => {
  // Отдельный процесс задаёт часовой пояс до инициализации Date на Windows и Linux.
  const result = execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `import { futureTime } from "./lib/appointments.ts";
    const now = Date.UTC(2027, 2, 27);
    const slots = ["01:30", "02:30", "03:30"];
    console.log(JSON.stringify(slots.map(t => futureTime("2027-03-28T" + t, now))));`,
    ],
    { encoding: "utf8", env: { ...process.env, TZ: "Europe/Berlin" } },
  );
  expect(JSON.parse(result)).toEqual([
    "2027-03-28T00:30:00.000Z",
    null,
    "2027-03-28T01:30:00.000Z",
  ]);
});
