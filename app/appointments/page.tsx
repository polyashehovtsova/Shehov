"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { futureTime, visitError } from "@/lib/appointments";

const card =
  "grid min-w-0 content-start gap-4 rounded-card bg-tile p-5 shadow-card";
const button =
  "rounded-pill bg-fade-button px-5 py-3 text-action text-on-primary disabled:opacity-50";
const light = "rounded-pill bg-muted px-4 py-3 text-action";
const statuses = {
  scheduled: "Назначен",
  completed: "Завершён",
  cancelled: "Отменён",
};
type Visit = {
  id: string;
  pet_id: string;
  doctor_id: string;
  starts_at: string;
  status: keyof typeof statuses;
  conclusion: string | null;
  recommendations: string | null;
};
type Pet = { id: string; name: string; species: string };
type Doctor = { id: string; display_name: string; specialty: string };
type Model = {
  pets: Pet[];
  doctors: Doctor[];
  visits: Visit[];
  name: string;
  doctor: boolean;
};
function field(data: FormData, key: string) {
  return String(data.get(key) ?? "").trim();
}
function failure(e: unknown) {
  return visitError((e as { code?: string })?.code);
}
function Notice({ error, info }: { error: string; info: string }) {
  return error ? (
    <p role="alert" className="rounded-control bg-records p-3">
      {error}
    </p>
  ) : info ? (
    <p role="status" className="rounded-control bg-topics p-3">
      {info}
    </p>
  ) : null;
}
let client: SupabaseClient | undefined;
export default function Page() {
  const [uid, setUid] = useState<string | null>();
  const [configured, setConfigured] = useState(true);
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
      key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) {
      setConfigured(false);
      return;
    }
    client ??= createClient(url, key);
    const { data } = client.auth.onAuthStateChange((_, s) =>
      setUid(s?.user.id ?? null),
    );
    return () => data.subscription.unsubscribe();
  }, []);
  return (
    <main className="mx-auto grid min-h-screen max-w-4xl content-start gap-6 px-4 py-7 text-ink [&_button]:cursor-pointer [&_label]:grid [&_label]:min-w-0 [&_label]:gap-2 [&_input]:min-w-0 [&_select]:min-w-0">
      <Link
        href="/"
        className="w-fit rounded-pill bg-surface px-5 py-3 text-action shadow-card"
      >
        ← На главную
      </Link>
      {!configured ? (
        <p role="alert">
          Подключение к базе не настроено. Проверьте настройки Supabase.
        </p>
      ) : uid === undefined || !client ? (
        <p role="status">Проверяем вход…</p>
      ) : uid ? (
        <Dashboard key={uid} uid={uid} db={client} />
      ) : (
        <Login db={client} />
      )}
    </main>
  );
}
function Login({ db }: { db: SupabaseClient }) {
  const [register, toggle] = useState(false),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [info, tell] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const credentials = {
      email: field(data, "email"),
      password: String(data.get("password")),
    };
    fail("");
    tell("");
    wait(true);
    try {
      const result = register
        ? await db.auth.signUp({
            ...credentials,
            options: {
              data: { name: field(data, "name") },
              emailRedirectTo: window.location.origin + "/appointments",
            },
          })
        : await db.auth.signInWithPassword(credentials);
      if (result.error) throw result.error;
      if (!result.data.session) {
        toggle(false);
        tell(
          "Проверьте почту. Подтвердите регистрацию по ссылке из письма и войдите.",
        );
      }
    } catch (e) {
      fail(failure(e));
    } finally {
      wait(false);
    }
  }
  return (
    <section className="mx-auto grid w-full max-w-md gap-5 sm:mt-10">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-display">
          {register ? "Регистрация" : "Мои приёмы"}
        </h1>
        <span className="rounded-pill bg-topics px-4 py-2 font-bold">
          ExoVet
        </span>
      </div>
      <form className={card} onSubmit={submit}>
        <p className="text-secondary">
          {register
            ? "Создайте профиль владельца питомца."
            : "Войдите, чтобы записать питомца или открыть расписание врача."}
        </p>
        {register && (
          <label>
            Имя
            <input name="name" required maxLength={100} pattern=".*\S.*" />
          </label>
        )}
        <label>
          Электронная почта
          <input required name="email" type="email" autoComplete="email" />
        </label>
        <label>
          Пароль
          <input
            required
            name="password"
            type="password"
            autoComplete={register ? "new-password" : "current-password"}
            minLength={register ? 8 : 1}
          />
        </label>
        <Notice error={error} info={info} />
        <button disabled={busy} className={button}>
          {busy ? "Подождите…" : register ? "Создать аккаунт" : "Войти"}
        </button>
        <button
          type="button"
          disabled={busy}
          className="py-2 font-bold"
          onClick={() => {
            toggle(!register);
            tell("");
            fail("");
          }}
        >
          {register ? "Уже есть аккаунт" : "Зарегистрироваться"}
        </button>
      </form>
    </section>
  );
}

async function loadData(db: SupabaseClient, uid: string): Promise<Model> {
  const [profile, doctors, pets, visits] = await Promise.all([
    db.from("owners").select("display_name").eq("id", uid).maybeSingle(),
    db.from("doctors").select("*").order("display_name"),
    db.from("pets").select("id,name,species").order("name"),
    db.from("appointments").select("*").order("starts_at"),
  ]);
  for (const r of [profile, doctors, pets, visits]) if (r.error) throw r.error;
  const doctor = doctors.data?.find((d) => d.id === uid);
  if (!doctor && !profile.data) throw new Error("profile");
  return {
    doctor: !!doctor,
    name: doctor?.display_name ?? profile.data?.display_name,
    doctors: doctors.data!,
    pets: pets.data!,
    visits: visits.data!,
  };
}
function Dashboard({ uid, db }: { uid: string; db: SupabaseClient }) {
  const [model, show] = useState<Model>(),
    [error, fail] = useState(""),
    [info, tell] = useState(""),
    [busy, wait] = useState(false),
    [editing, edit] = useState("");
  useEffect(() => {
    let alive = true;
    loadData(db, uid)
      .then((m) => {
        if (alive) show(m);
      })
      .catch((e) => {
        if (alive) fail(failure(e));
      });
    return () => {
      alive = false;
    };
  }, [db, uid]);
  async function refresh() {
    try {
      show(await loadData(db, uid));
    } catch {
      fail(
        "Не удалось обновить список. Нажмите «Обновить», прежде чем повторять действие.",
      );
    }
  }
  async function run(work: () => Promise<void>) {
    if (busy) return;
    wait(true);
    fail("");
    tell("");
    try {
      await work();
    } catch (e) {
      fail(failure(e));
    } finally {
      wait(false);
    }
  }
  async function save(
    request: PromiseLike<{ error: unknown }>,
    message: string,
  ) {
    const { error } = await request;
    if (error) throw error;
    edit("");
    tell(message);
    await refresh();
  }
  function form(work: (data: FormData) => Promise<void>) {
    return (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      void run(() => work(data));
    };
  }
  const visits = db.from("appointments");
  function change(id: string, values: Partial<Visit>, message: string) {
    return save(
      visits.update(values).eq("id", id).select("id").single(),
      message,
    );
  }
  async function schedule(data: FormData, id?: string) {
    const starts_at = futureTime(field(data, "time"));
    if (!starts_at) {
      fail("Выберите время в будущем. При переводе часов некоторые значения недоступны.");
      return;
    }
    if (id) return change(id, { starts_at }, "Время приёма изменено");
    return save(
      visits
        .insert({
          pet_id: field(data, "pet"),
          doctor_id: field(data, "doctor"),
          starts_at,
        })
        .select("id")
        .single(),
      "Запись подтверждена",
    );
  }
  const time = (
    <label>
      Дата и время
      <input type="datetime-local" required name="time" />
      <small className="text-secondary">По местному времени устройства</small>
    </label>
  );
  const records = model?.visits.filter((v) => v.status === "completed") ?? [];
  const appointments =
    model?.visits.filter((v) => v.status !== "completed") ?? [];
  function visit(v: Visit) {
    const pet = model?.pets.find((p) => p.id === v.pet_id),
      doctor = model?.doctors.find((d) => d.id === v.doctor_id);
    const date = new Date(v.starts_at);
    return (
      <article key={v.id} className={card + " wrap-anywhere"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-subtitle">
            {pet?.name} · {pet?.species}
          </h3>
          <span
            className={
              "rounded-pill px-3 py-1 font-bold " +
              (v.status === "cancelled"
                ? "bg-line"
                : v.status === "completed"
                  ? "bg-topics"
                  : "bg-home")
            }
          >
            {statuses[v.status]}
          </span>
        </div>
        <div>
          <p className="font-bold">
            {date.toLocaleString("ru-RU", {
              dateStyle: "long",
              timeStyle: "short",
            })}
          </p>
          <p className="text-secondary">
            {doctor?.display_name} · {doctor?.specialty}
          </p>
        </div>
        {v.status === "completed" ? (
          <div className="grid gap-2 whitespace-pre-wrap">
            <strong>Заключение</strong>
            <p>{v.conclusion}</p>
            <strong>Рекомендации</strong>
            <p>{v.recommendations}</p>
          </div>
        ) : model?.doctor ? (
          v.status === "scheduled" &&
          (date.getTime() > Date.now() ? (
            <p>
              После начала приёма обновите список, чтобы заполнить медкарту.
            </p>
          ) : (
            <form
              className="grid gap-3"
              onSubmit={form(async (data) => {
                const conclusion = field(data, "conclusion"),
                  recommendations = field(data, "recommendations");
                if (!conclusion || !recommendations) {
                  fail("Заполните заключение и рекомендации.");
                  return;
                }
                await change(
                  v.id,
                  { status: "completed", conclusion, recommendations },
                  "Заключение добавлено в медкарту",
                );
              })}
            >
              <label>
                Заключение
                <textarea name="conclusion" required maxLength={2000} />
              </label>
              <label>
                Рекомендации
                <textarea name="recommendations" required maxLength={2000} />
              </label>
              <button className={button}>Завершить приём</button>
            </form>
          ))
        ) : v.status === "cancelled" ? (
          <button
            className="py-2 font-bold text-danger"
            onClick={() => {
              if (window.confirm("Удалить отменённую запись?"))
                void run(() =>
                  save(
                    visits.delete().eq("id", v.id).select("id").single(),
                    "Запись удалена",
                  ),
                );
            }}
          >
            Удалить запись
          </button>
        ) : editing === v.id ? (
          <form
            className="grid gap-3"
            onSubmit={form((data) => schedule(data, v.id))}
          >
            {time}
            <button className={button}>Сохранить время</button>
            <button type="button" onClick={() => edit("")}>
              Назад
            </button>
          </form>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button className={light} onClick={() => edit(v.id)}>
              Перенести
            </button>
            <button
              className="p-2 font-bold text-danger"
              onClick={() => {
                if (window.confirm("Отменить приём?"))
                  void run(() =>
                    change(v.id, { status: "cancelled" }, "Запись отменена"),
                  );
              }}
            >
              Отменить приём
            </button>
          </div>
        )}
      </article>
    );
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 wrap-anywhere">
          <h1 className="text-display">
            {model?.doctor ? "Расписание врача" : "Мои приёмы"}
          </h1>
          {model && (
            <p className="text-secondary">
              {model.name} · {model.doctor ? "Ветеринар" : "Владелец"}
            </p>
          )}
        </div>
        <button
          className={light}
          disabled={busy}
          onClick={() =>
            run(async () => {
              const r = await db.auth.signOut({ scope: "local" });
              if (r.error) throw r.error;
            })
          }
        >
          Выйти
        </button>
      </div>
      <div className="sticky top-2 z-10 empty:hidden">
        <Notice error={error} info={busy ? "Обновляем…" : info} />
      </div>
      {!model && !error ? <p role="status">Загружаем приёмы…</p> : null}
      <fieldset
        disabled={busy}
        className={
          "grid min-w-0 items-start gap-6 " +
          (model && !model.doctor ? "md:grid-cols-2" : "")
        }
      >
        {model && !model.doctor && (
          <section className="grid min-w-0 gap-4">
            {model.pets.length > 0 && (
              <form className={card} onSubmit={form((data) => schedule(data))}>
                <h2 className="text-subtitle">Запись на приём</h2>
                <label>
                  Питомец
                  <select name="pet" required>
                    {model.pets.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} · {p.species}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Ветеринар
                  <select name="doctor" required>
                    {model.doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.display_name} · {d.specialty}
                      </option>
                    ))}
                  </select>
                </label>
                {time}
                {model.doctors.length ? (
                  <button className={button}>Записаться</button>
                ) : (
                  <p>Врачей пока нет. Обновите список позже.</p>
                )}
                <small className="text-secondary">
                  Учебная запись. Данные не передаются в клинику.
                </small>
              </form>
            )}
            <details
              key={model.pets.length}
              open={!model.pets.length}
              className="rounded-card bg-topics p-5"
            >
              <summary className="cursor-pointer text-action">
                Добавить питомца
              </summary>
              <form
                className="mt-4 grid gap-4"
                onSubmit={form(async (data) => {
                  const name = field(data, "name"),
                    species = field(data, "species");
                  if (!name || !species) {
                    fail("Введите кличку и вид питомца.");
                    return;
                  }
                  await save(
                    db
                      .from("pets")
                      .insert({ name, species, owner_id: uid })
                      .select("id")
                      .single(),
                    "Питомец добавлен",
                  );
                })}
              >
                <label>
                  Кличка
                  <input name="name" required maxLength={24} />
                </label>
                <label>
                  Вид
                  <input
                    name="species"
                    required
                    maxLength={80}
                    placeholder="Например, геккон"
                  />
                </label>
                <button className={button}>Добавить</button>
              </form>
            </details>
          </section>
        )}
        <section className="grid min-w-0 gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-subtitle">Записи</h2>
            <button className={light} onClick={() => run(refresh)}>
              Обновить
            </button>
          </div>
          {model &&
            (!appointments.length ? (
              <div className={card + " bg-topics"}>
                <strong>Записей пока нет</strong>
                <p>
                  {model.doctor
                    ? "Когда владелец запишется, обновите список."
                    : model.pets.length
                      ? "Выберите питомца и время приёма."
                      : "Сначала добавьте питомца."}
                </p>
              </div>
            ) : (
              appointments.map(visit)
            ))}
          {records.length > 0 && (
            <>
              <h2 className="text-subtitle">
                {model?.doctor ? "Завершённые приёмы" : "Медкарта"}
              </h2>
              {records.slice().reverse().map(visit)}
            </>
          )}
        </section>
      </fieldset>
    </>
  );
}
