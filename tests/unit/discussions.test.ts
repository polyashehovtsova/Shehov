import { expect, test } from "vitest";
import { matches, posts } from "@/components/discussions/data";

test("поиск по имени питомца без учёта регистра", () => {
  expect(posts.filter(p => matches(p, [], " БУБЛИК ")).map(p => p.id)).toEqual(["bublik"]);
});

test("темы объединяются, а вид питомца сужает выбор", () => {
  const selected = ["Питание", "Линька", "Ящерицы"];
  expect(posts.filter(p => matches(p, selected, "")).map(p => p.id)).toEqual(["bublik"]);
  expect(posts.some(p => matches(p, [...selected, "Орнитологи"], ""))).toBe(false);
});
