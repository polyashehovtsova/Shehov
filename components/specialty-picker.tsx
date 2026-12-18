"use client";

import { useState } from "react";

const messages = {
  loading: "Подбираем специалиста…",
  timeout: "Ответ занял слишком много времени. Попробуйте ещё раз.",
  error: "Подбор недоступен. Повторите запрос или выберите врача вручную.",
  refused: "Не удалось подобрать врача. Укажите один вид рептилии, птицы или грызуна.",
};

export function SpecialtyPicker({ demo, choose }: { demo?: string; choose: (name: string) => void }) {
  const [message, setMessage] = useState(
    demo === "loading" || demo === "error" || demo === "timeout" ? messages[demo] : ""
  );
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("animal")).trim();
    if (!query) return setMessage("Введите вид питомца.");
    setBusy(true);
    setMessage(messages.loading);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 13000);
    try {
      const res = await fetch("/api/specialty", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }), signal: controller.signal,
      });
      if (!res.ok) return setMessage(res.status === 504 ? messages.timeout : messages.error);
      const { specialty } = await res.json();
      if (!specialty) return setMessage(messages.refused);
      choose(specialty);
      setMessage("ИИ рекомендует направление «" + specialty + "». Врачи показаны ниже.");
    } catch {
      setMessage(controller.signal.aborted ? messages.timeout : messages.error);
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mb-6 rounded-card border border-line bg-surface p-5 shadow-card">
      <label htmlFor="animal" className="font-semibold">Поможем подобрать врача</label>
      <p id="animal-note" className="my-2 text-caption text-secondary">
        Укажите вид питомца или задайте вопрос о выборе врача. Текст отправим ИИ. Не вводите личные данные.
      </p>
      <div className="flex flex-wrap gap-3">
        <input id="animal" name="animal" maxLength={240} required disabled={busy}
          aria-describedby="animal-note" placeholder="К кому записать геккона?"
          className="min-w-0 flex-1 basis-56 rounded-xl border border-line px-3 py-2" />
        <button type="submit" disabled={busy} className="rounded-full border border-primary px-5 py-2 font-semibold text-primary disabled:opacity-60">
          {busy ? "Ищем…" : "Подобрать с ИИ"}
        </button>
      </div>
      <p aria-live="polite" className="text-body empty:hidden mt-3">{message}</p>
    </form>
  );
}
