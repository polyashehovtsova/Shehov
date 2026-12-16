"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Navigation } from "@/components/navigation/navigation";

const trackers = [
  { name: "Питание", icon: "food", value: "19:00", note: "Сегодня · сверчки" },
  { name: "Линька", icon: "skin", value: "3 дня", note: "До ожидаемой линьки" },
  { name: "Террариум", icon: "climate", value: "28 °C · 55%", note: "Температура и влажность" },
  { name: "Вес", icon: "weight", value: "45 г", note: "Последний замер" },
] as const;
const card = "rounded-card bg-tile p-5 shadow-card";
const action = "block w-full rounded-pill bg-fade-button px-4 py-4 text-center text-action text-on-primary";
const round = "grid size-11 place-items-center rounded-full bg-tile shadow-card";

function Badge({ icon }: { icon: string }) {
  return <Image src={"/images/" + icon + ".svg"} alt="" width={52} height={52} />;
}

function Tip({ active }: { active: boolean }) {
  return (
    <>
      {active && <h2 className="news-heading">Новое</h2>}
      <aside className="pet-tip">
        <Badge icon={active ? "doc" : "food"} />
        <div>
          <strong>{active ? "Подсказка" : "Совет"}</strong>
          <p>{active
            ? "Здесь будут новые уведомления от врачей и других пользователей. А также предстоящие записи к врачу"
            : "Начните с трекера питания — он напомнит, когда пора кормить питомца"}</p>
        </div>
      </aside>
    </>
  );
}

function WeightGraph() {
  return (
    <span className="weight-graph">
      <svg viewBox="0 0 255 51" role="img" aria-label="Динамика веса с 12 по 30 ноября">
        <path d="M0 49H255" stroke="currentColor" opacity=".25"/>
        <path d="M5 43 89 31 169 35 249 9" stroke="currentColor" strokeWidth="2" fill="none"/>
        {[[5,43],[89,31],[169,35],[249,9]].map(([x,y]) =>
          <circle key={x} cx={x} cy={y} r="3" fill="currentColor"/>)}
      </svg>
      <span>12 ноя</span><span>30 ноя</span>
    </span>
  );
}

function TrackerPanel({ selected, edit }: { selected: string[]; edit: () => void }) {
  if (!selected.length) return (
    <section className="pet-empty">
      <div><Badge icon="food"/><Badge icon="weight"/><Badge icon="skin"/></div>
      <h2>Трекеров пока нет</h2>
      <p>Добавьте трекер — мы напомним о кормлении, взвешивании и линьке</p>
      <button onClick={edit}>Начать отслеживание</button>
    </section>
  );
  return (
    <section>
      <div className="tracker-title">
        <h2>Трекеры</h2>
        <button onClick={edit}>Все</button>
      </div>
      <div className="tracker-grid">
        {trackers.filter(t => selected.includes(t.name)).map(t =>
          <button key={t.name} data-type={t.icon} onClick={edit}>
            <span><Badge icon={t.icon}/>{t.name}</span>
            <strong>{t.value}</strong>
            <small>{t.note}</small>
            {t.icon === "weight" && <WeightGraph/>}
          </button>
        )}
      </div>
    </section>
  );
}

export function Home({ state }: { state: string }) {
  const [pets, setPets] = useState(["Бублик", "Плюша"]);
  const [pet, setPet] = useState(0);
  const [data, setData] = useState<Record<number, string[]>>({
    0: state === "success" ? trackers.map(t => t.name) : [],
  });
  const [panel, setPanel] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = data[pet] ?? [];
  const loading = state === "loading";
  const error = state === "error";
  const active = selected.length > 0;
  function open(name: string) {
    setPanel(name);
    dialog.current?.showModal();
  }
  function choose(i: number) {
    setPet(i);
    dialog.current?.close();
  }
  function picture(i: number) {
    return i === 1 ? "/images/python.webp" : "/images/bublik.webp";
  }
  const title = loading ? "Загружаем данные" : error ? "Данные недоступны" :
    !active ? "пока без трекеров" : selected.includes("Питание") ? "ждёт ужин в 19:00" : "под наблюдением";
  return (
    <main id="home" className="pet-canvas">
      <div className="pet-screen">
        <header>
          <button aria-label="Меню" onClick={() => open("Меню")}><span className="menu-dots"/></button>
          <button aria-label="Профиль" onClick={() => open("Профиль")}>П</button>
        </header>
        <section className="pet-hero" data-active={active && !loading && !error}>
          <Image src={picture(pet)} alt={pet === 1 ? "Питон" : "Геккон"} width={400} height={400} priority unoptimized/>
          <p>Привет, Поля</p>
          <h1>{!loading && !error && pets[pet] + " "}{title}</h1>
          <div className="pet-picker">
            {pets.slice(0,2).map((name,i) =>
              <button key={i} aria-pressed={i === pet} aria-label={name} onClick={() => choose(i)}>
                <Image src={picture(i)} width={48} height={48} alt="" unoptimized/>
              </button>
            )}
            <button aria-label="Добавить питомца" onClick={() => open("Добавить питомца")}>+</button>
          </div>
        </section>
        <div aria-live="polite">
          {loading ? (
            <div role="status" className={card + " grid gap-4 motion-safe:animate-pulse"}>
              <span>Загружаем трекеры…</span>
              <div className="h-16 rounded-control bg-line"/><div className="h-12 rounded-control bg-line"/>
            </div>
          ) : error ? (
            <section role="alert" className={card}>
              <p className="mb-4">Не удалось загрузить трекеры. Проверьте соединение и попробуйте ещё раз.</p>
              <Link href="/?state=success" className={action}>Повторить загрузку</Link>
            </section>
          ) : (
            <>
              <TrackerPanel selected={selected} edit={() => open("Настроить трекеры")}/>
              <Tip active={active}/>
            </>
          )}
        </div>
        <Navigation open={open}/>
      </div>
      <dialog ref={dialog} aria-labelledby="panel" className="m-auto w-11/12 max-w-md rounded-card bg-tile p-6 text-ink shadow-raised backdrop:bg-ink/40">
        <div className="mb-5 flex items-center justify-between gap-2">
          <h2 id="panel" className="text-subtitle">{panel}</h2>
          <button aria-label="Закрыть" className={round} onClick={() => dialog.current?.close()}>×</button>
        </div>
        {panel === "Настроить трекеры" && (
          <form key={pet + selected.join()} onSubmit={e => {
            e.preventDefault();
            const values = new FormData(e.currentTarget).getAll("tracker").map(String);
            setData({ ...data, [pet]: values });
            dialog.current?.close();
          }}>
            <p className="mb-4 text-body text-secondary">Выберите показатели для питомца. Значения демонстрационные.</p>
            {trackers.map(t => <label key={t.name} className="flex items-center gap-3 py-3">
              <input className="size-5 accent-ink" type="checkbox" name="tracker" value={t.name} defaultChecked={selected.includes(t.name)}/>
              {t.name}
            </label>)}
            <button className={action + " mt-4"}>Сохранить</button>
          </form>
        )}
        {panel === "Питомцы" && <>
          {pets.map((name,i) => <button className="block w-full wrap-anywhere py-3 text-left" key={i} onClick={() => choose(i)}>{name}</button>)}
          <button className={action} onClick={() => setPanel("Добавить питомца")}>Добавить питомца</button>
        </>}
        {panel === "Добавить питомца" && <form onSubmit={e => {
          e.preventDefault();
          const name = String(new FormData(e.currentTarget).get("name")).trim();
          if (name) { setPets([...pets, name]); choose(pets.length); }
        }}>
          <label>Кличка геккона<input name="name" required pattern=".*\S.*" maxLength={24} className="mb-4 mt-2"/></label>
          <button className={action}>Добавить</button>
        </form>}
        {panel === "Профиль" && <p>Поля · владелец питомцев</p>}
        {panel === "Меню" && <div className="grid gap-4">
          <button onClick={() => setPanel("Питомцы")}>Мои питомцы</button>
          <Link className={action} href="/doctors">Найти врача</Link>
        </div>}
        {panel === "Обсуждения" && <>
          <p className="mb-4">Лента обсуждений пока в разработке. Уже можно выбрать специалиста по виду питомца.</p>
          <Link href="/doctors" className={action}>Найти врача</Link>
        </>}
      </dialog>
    </main>
  );
}
