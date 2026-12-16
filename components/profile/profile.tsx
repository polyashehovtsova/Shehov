"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Navigation } from "@/components/navigation/navigation";

const primary = "block w-full rounded-pill bg-fade-button py-3 text-action text-on-primary text-center";
const stats = [["5 лет","стаж"], ["4,9","рейтинг"], ["128","отзывов"]];
const about = "Врач-герпетолог. Лечу змей, ящериц и черепах, помогаю с диагностикой и профилактикой, консультирую по содержанию, кормлению и организации террариума.";
const conversation = [
  "Здравствуйте, Поля! Чем помочь?",
  "Бублик третий день плохо ест.",
  "Когда он последний раз линял?",
  "Три дня назад.",
  "Осталась ли старая кожа на пальцах?",
  "Да, на двух пальцах.",
  "Давайте осмотрим Бублика в клинике.",
];

function Chat({state, open, fromThread}: {state:string; fromThread:boolean; open:(panel:string)=>void}) {
  const history = useRef<HTMLDivElement>(null);
  const [messages,setMessages] = useState<string[]>(state==="chat-success" ? ["Спасибо! Подойдёт завтра."] : []);
  const [error,setError] = useState(state==="chat-error");
  const [slot,setSlot] = useState("");
  const [editing,setEditing] = useState(false);
  return <>
    <header className="gap-3">
      <Link className="round" aria-label="К профилю врача" href={fromThread ? "?state=success&from=thread" : "?state=success"}>←</Link>
      <span className="round initials">АС</span>
      <div className="grow"><h1 className="text-action">Анна Соколова</h1><small className="text-success">● Герпетолог · в сети</small></div>
      <button aria-label="Мой профиль" onClick={()=>open("Профиль")}>П</button>
    </header>
    <div className="doctor-scroll" ref={history}>
      <div className="mx-auto w-fit rounded-pill bg-muted px-4 py-1 text-caption">Сегодня</div>
      {conversation.map((line,i)=><p key={line} className={i%2 ? "bubble outgoing":"bubble"}>{line}</p>)}
      <section className="bubble">
        <h2 className="text-action">{slot ? "Запись на осмотр" : "Осмотр у герпетолога"}</h2>
        <p className="mb-2">Завтра, {slot || "14:00"} · от 2000 ₽</p>
        {editing ? <form onSubmit={e=>{
          e.preventDefault();
          setSlot(String(new FormData(e.currentTarget).get("time")));setEditing(false);
        }}>
          <label>Время приёма<select name="time" defaultValue={slot || "14:00"}>
            {["14:00","15:30","17:00"].map(value=><option key={value}>{value}</option>)}
          </select></label>
          <p className="my-2 text-caption">Учебная запись. Данные не отправляются в клинику.</p>
          <button className={primary}>Подтвердить время</button>
          <button className="w-full py-2" onClick={()=>setEditing(false)} type="button">Назад</button>
        </form> : <>
          {slot && <p role="status" className="mb-2 text-success">Учебная запись подтверждена</p>}
          <button className={primary} onClick={()=>setEditing(true)}>{slot ? "Изменить время" : "Записаться"}</button>
        </>}
      </section>
      {messages.map((line,i)=><p key={i} className="bubble outgoing">{line}</p>)}
    </div>
    {error && <p role="alert" className="text-danger">Введите сообщение</p>}
    <form className="flex gap-2" onSubmit={e=>{
      e.preventDefault();
      const body=String(new FormData(e.currentTarget).get("message")).trim();
      setError(!body);
      if (!body) return;
      setMessages([...messages,body]);e.currentTarget.reset();
      requestAnimationFrame(()=>history.current?.scrollTo(0,history.current.scrollHeight));
    }}>
      <input aria-label="Сообщение" name="message" placeholder="Сообщение…" maxLength={1000}/>
      <button className="round bg-fade-button text-on-primary" aria-label="Отправить">↑</button>
    </form>
  </>;
}

export function Profile({state,fromThread}:{state:string;fromThread:boolean}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [panel,setPanel]=useState("");
  function open(name:string){setPanel(name);dialog.current?.showModal()}
  const back=fromThread ? "/discussions?state=thread" : "/doctors";
  const missing=state==="empty";
  return <main className="pet-canvas clinician">
    <div className="pet-screen">
      {state.startsWith("chat") ? <Chat state={state} open={open} fromThread={fromThread}/> : <>
        <header>
          <Link href={back} aria-label="Назад" className="round">←</Link>
          <button aria-label="Мой профиль" onClick={()=>open("Профиль")}>П</button>
        </header>
        <div className="doctor-scroll" tabIndex={0}>
          {state==="loading" ? <div role="status" className="space-y-4 text-center motion-safe:animate-pulse">
            <div className="mx-auto size-28 rounded-full bg-muted"/>Загружаем профиль…
            <div className="h-24 rounded-card bg-surface"/><div className="h-36 rounded-card bg-surface"/>
          </div> : missing || state==="error" ? <section className="info text-center" role="status">
            <h1 className="text-title mb-4">{missing ? "Профиль не найден" : "Не удалось загрузить профиль"}</h1>
            <Link className={primary} href={missing?"/doctors":"?state=success"}>{missing?"Выбрать другого врача":"Повторить загрузку"}</Link>
          </section> : <>
            <div className="identity">
              <div className="initials">АС</div>
              <h1>Анна Соколова</h1>
              <p>Герпетолог · экзотические животные</p>
              <p className="text-habitat">★ 4,9 · 128 отзывов</p>
            </div>
            <dl className="stats">{stats.map(([value,label])=><div key={label}>
              <dt>{label}</dt><dd>{value}</dd>
            </div>)}</dl>
            <section><h2>О себе</h2><p>{about}</p></section>
            <section className="info">
              <h2>Из обсуждений</h2>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/discussions?state=thread"><strong>Геккон не ест 3 дня</strong>Ответ Анны в ветке о питании и линьке</Link>
                <button onClick={()=>open("Уход после линьки")}><strong>Уход после линьки</strong>Как вести наблюдения за питомцем</button>
              </div>
            </section>
            <dl className="info terms">
              <div><dt>Тип приёма</dt><dd>На дому и в клинике</dd></div>
              <div><dt>Стоимость</dt><dd>от 2000 ₽</dd></div>
              <div><dt>Ближайшая запись</dt><dd>Завтра, 14:00</dd></div>
            </dl>

          </>}
        </div>
        {!missing && state !== "loading" && state !== "error" && <Link className={primary} href={fromThread ? "?state=chat&from=thread" : "?state=chat"}>Написать в чат</Link>}
        <Navigation doctors open={open}/>
      </>}
    </div>
    <dialog ref={dialog} className="m-auto rounded-card bg-tile text-ink p-5 w-11/12 max-w-sm">
      <h2 className="text-subtitle mb-4">{panel}</h2>
      {panel==="Уход после линьки" ? <><p>Марина В. · 1 ч назад</p><p className="my-3">У моего геккона после линьки тоже менялся аппетит. Я записывала кормления, чтобы потом показать врачу.</p><Link href="/discussions?state=thread" className="text-habitat">Открыть ветку</Link></> :
        panel==="Питомцы" ? <Link href="/">Бублик и Плюша · К трекерам →</Link> : <p>Поля · владелец питомцев</p>}
      <button onClick={()=>dialog.current?.close()} className={primary+" mt-4"}>Закрыть</button>
    </dialog>
  </main>;
}
