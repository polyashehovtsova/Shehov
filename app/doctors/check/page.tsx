"use client";

import Link from "next/link";
import { useState } from "react";
import cases from "./cases.json";

async function ask(query: string): Promise<string> {
  const signal = AbortSignal.timeout(15000);
  try {
    const response = await fetch("/api/specialty", {
      method: "POST", signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    if (!response.ok) return "Ошибка " + response.status;
    const { specialty } = await response.json();
    if (specialty === null) return "Отказ";
    return typeof specialty === "string" ? specialty : "Ошибка формата";
  } catch {
    return signal.aborted ? "Таймаут" : "Ошибка запроса";
  }
}

export default function Check() {
  const [running, setRunning] = useState(false);
  const [rows, setRows] = useState<string[][]>([]);
  async function run() {
    if (running) return;
    setRunning(true);
    const results: string[][] = cases.map(() => []);
    setRows([]);
    try {
      for (const pass of [0, 1]) {
        for (const [i, [query, expected]] of cases.entries()) {
          if (pass && results[i][0] !== expected) continue;
          results[i][pass] = await ask(query);
          setRows(results.map(row => [...row]));
        }
      }
    } finally {
      setRunning(false);
    }
  }
  const good = cases.filter(([, expected], i) => rows[i]?.[0] === expected).length;
  const stable = cases.filter(([, expected], i) => rows[i]?.[1] === expected).length;
  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <Link href="/doctors" className="underline">← Поиск врача</Link>
      <h1 className="mt-5 text-3xl font-bold">Проверка подбора врача</h1>
      <p className="my-4">Отправим ИИ 10 учебных вопросов и повторим удачные. Записи на приём не создаются.</p>
      <button onClick={run} disabled={running} className="rounded-full bg-stone-900 px-6 py-3 text-white disabled:opacity-60">
        {running ? "Проверяем…" : "Запустить проверку"}
      </button>
      <p role="status" className="my-4">{running ? "Получено ответов — " + rows.flat().length :
        rows.length ? "Верно — " + good + " из 10. Подтверждено повторно — " + stable + " из " + good : "Проверка ещё не запускалась"}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr>{["№","Запрос","Ожидание","Ответ","Повтор"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>{cases.map(([q,e],i) => (
            <tr key={q} className="border-t border-stone-300">
              <td className="p-2">{i+1}</td><td className="p-2">{q}</td><td className="p-2">{e}</td>
              {[0,1].map(j => {
                const value = rows[i]?.[j];
                return <td key={j} className="whitespace-nowrap p-2">{value ? (value === e ? "✓ " : "✗ ") + value : "—"}</td>;
              })}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </main>
  );
}
