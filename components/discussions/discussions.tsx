"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Navigation } from "@/components/navigation/navigation";
import { groups, matches, posts, replies, type Post } from "./data";

const primary = "rounded-pill bg-fade-button px-5 py-3 text-action text-on-primary";
const pale = "rounded-pill bg-surface px-4 py-2 text-action";
const example: Post = { id:"sample", author:"Поля", time:"только что", label:"Уход", tags:["Уход"], title:"Как вы ведёте дневник ухода?", body:"Какие наблюдения вы записываете каждый день?" };
const doctor = "Анна Соколова";

function Person({name, time}: {name:string; time:string}) {
  return <div className="person">
    <span aria-hidden="true">{name.split(" ").map(word => word[0]).join("")}</span>
    <strong>{name}</strong> <small>{time}</small>
  </div>;
}

function Entry({post, count, visit}: {post:Post; count:number; visit?:()=>void}) {
  const content = <>
    <Person name={post.author} time={post.time}/>
    <span className="tag">{post.label}</span>
    <strong className="post-title block mt-3">{post.title}</strong>
    <span className="block mt-1 leading-snug">{post.body}</span>
    {post.pet && <span className="pet-photo">
      <span><strong className="block text-action">{post.pet[1]}</strong>{post.pet[2]}</span>
      <Image src={"/images/"+post.pet[0]+".webp"} width={120} height={120} alt="" unoptimized/>
    </span>}
    <span className="mt-3 flex items-center justify-between">
      <span className="inline-flex gap-2 items-center">
        <Image src="/images/topics.svg" width={16} height={16} alt="Ответы" className="invert"/>{count}
      </span>
      {post.id==="bublik" && <span className="tag">✓ Ответил врач</span>}
    </span>
  </>;
  return visit ? <button className="post" onClick={visit}>{content}</button> : <article className="post">{content}</article>;
}

function Welcome({done}:{done:()=>void}) {
  return <div className="welcome">
    <Image className="mx-auto" src="/images/parrot.webp" width={124} height={124} alt="Попугай" unoptimized/>
    <h2 className="text-title">Найдите ответ вместе</h2>
    <p>Читайте обсуждения, задавайте вопросы и делитесь опытом с другими владельцами.</p>
    {[
      ["Выбирайте темы","По видам питомцев и направлениям ветеринарии."],
      ["Читайте обсуждения","Находите похожие вопросы и ответы врачей."],
      ["Создавайте свои ветки","Задавайте вопросы и следите за ответами."],
    ].map(([title,copy],i)=><div key={title} className="flex items-center gap-3 border-b border-line py-3 text-left">
      <span className="avatar">{["⠿","⌕","+"][i]}</span>
      <div><strong>{title}</strong><p>{copy}</p></div>
    </div>)}
    <button className={primary+" mt-4 w-full"} onClick={done}>Перейти к обсуждениям</button>
  </div>;
}

export function Discussions({state}:{state:string}) {
  const modal = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const position = useRef(0);
  const [panel,setPanel] = useState(state==="new-error" ? "Новая ветка" : state==="intro" ? "Знакомство" : state==="filters" ? "Фильтры обсуждений" : "");
  const [feed,setFeed] = useState(state==="new-success" ? [example,...posts] : posts);
  const [thread,setThread] = useState<Post|undefined>(state==="new-success" ? example : state==="thread" || state.startsWith("reply-") ? posts.find(p=>p.id==="bublik") : undefined);
  const [comments,setComments] = useState(state==="reply-success" ? {...replies,bublik:[...replies.bublik,["Поля","только что","Спасибо, отмечу изменения в трекере."]]} : replies);
  const [selected,setSelected] = useState<string[]>(state==="filtered" ? ["Линька","Питание"] : []);
  const [draft,setDraft] = useState<string[]>([]);
  const [query,setQuery] = useState("");
  const [search,setSearch] = useState(false);
  const [mine,setMine] = useState(false);
  const [mode,setMode] = useState(state);
  const [message,setMessage] = useState("");
  const [notice,setNotice] = useState(state==="new-success" ? "Ветка создана" : state==="reply-error" ? "Введите текст ответа" : state==="reply-success" ? "Ответ добавлен" : "");
  const [invalid,setInvalid] = useState(state==="new-error");
  useEffect(()=>{
    if(panel) modal.current?.showModal();
    else modal.current?.close();
  },[panel]);
  function close(){setPanel(""); setInvalid(false)}
  function reset(){
    setMode("success"); setMine(false); setSelected([]); setQuery(""); setSearch(false);
    list.current?.scrollTo(0,0);
  }
  function visit(post?:Post) {
    if(post) position.current=list.current?.scrollTop ?? 0;
    setThread(post); setNotice(""); setMessage("");
    requestAnimationFrame(()=>list.current?.scrollTo(0,post?0:position.current));
  }
  const filtered = mode==="empty" ? [] : feed.filter(p=>(!mine||p.author==="Поля") && matches(p,selected,query));
  if(selected.length) filtered.sort((a,b)=>Number(b.id==="bublik")-Number(a.id==="bublik"));
  function count(post:Post){return (comments[post.id]?.length ?? 0)+Number(post.id==="bublik")}
  return <main className="pet-canvas discussions">
    <div className="pet-screen">
      <header>
        {thread ? <button aria-label="Назад" onClick={()=>visit()}>←</button> : <Link className="avatar" aria-label="На главную" href="/">←</Link>}
        <h1 className="text-display">{thread ? "Ветка" : "Обсуждения"}</h1>
        <button aria-label="Профиль" onClick={()=>setPanel("Профиль")}>П</button>
      </header>
      {!thread && <>
        <div className="segments">
          {["Лента","Мои ветки"].map((name,i)=><button key={name} aria-pressed={mine===!!i} onClick={()=>{
            setMine(!!i); setMode("success");list.current?.scrollTo(0,0);
          }}>{name}</button>)}
        </div>
        <div className="tools">
          <button className={pale} onClick={()=>{setDraft(selected);setPanel("Фильтры обсуждений")}}>☷ Темы</button>
          {selected.length > 0 && <div className="flex gap-1 overflow-x-auto overflow-y-hidden items-center">
            {selected.map(tag=><button className="tag shrink-0" key={tag} onClick={()=>setSelected(selected.filter(s=>s!==tag))}>{tag} ×</button>)}
          </div>}
          <button className="ml-auto p-2" aria-label="Поиск" onClick={()=>{setSearch(!search);setQuery("")}}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          </button>
        </div>
        {search && <input autoFocus type="search" aria-label="Поиск по обсуждениям" placeholder="Поиск по обсуждениям" value={query} onChange={e=>{setMode("success");setQuery(e.target.value)}}/>}
      </>}
      <div ref={list} className="feed" tabIndex={0} aria-label={thread?"Ветка":"Список обсуждений"}>
        {thread ? <>
          <Entry post={thread} count={count(thread)}/>
          <h2 className="my-4 text-subtitle">Ответы · {count(thread)}</h2>
          {thread.id==="bublik" && <article className="expert">
            <Person name={doctor} time="Герпетолог"/>
            <span className="tag">Ответ врача</span>
            <p className="my-3">Расскажите, когда Бублик полинял и как изменился его аппетит. Эти наблюдения пригодятся на осмотре.</p>
            <button className={primary} onClick={()=>setPanel("Профиль врача")}>Профиль врача</button>
          </article>}
          {(comments[thread.id]??[]).map(([name,time,body],i)=><article className="post" key={i}>
            <Person name={name} time={time}/><p className="my-2">{body}</p>
            <button className="text-success text-action" onClick={()=>{setMessage(name+", ");input.current?.focus()}}>Ответить</button>
          </article>)}
          {!count(thread) && <p>Здесь пока тихо. Напишите первый ответ.</p>}
        </> : mode==="loading" ? <div role="status" className="space-y-4 py-5 motion-safe:animate-pulse">Загружаем обсуждения…{[1,2,3].map(i=><div className="rounded-card bg-surface h-28" key={i}/>)}</div>
          : mode==="error" || !filtered.length ? <section className="py-8 text-center" role="status">
            <h2 className="text-subtitle mb-4">{mode==="error"?"Не удалось загрузить обсуждения":"По выбранным темам пока нет обсуждений"}</h2>
            <button className={primary} onClick={reset}>{mode==="error"?"Повторить загрузку":"Сбросить фильтры"}</button>
          </section>
          : filtered.map(post=><Entry key={post.id} post={post} count={count(post)} visit={()=>visit(post)}/>)}
      </div>
      {thread ? <>
        <div role="status">{notice}</div>
        <form className="flex gap-2 py-3" onSubmit={e=>{
          e.preventDefault();
          if(!message.trim()){setNotice("Введите текст ответа");return}
          setComments({...comments,[thread.id]:[...(comments[thread.id]??[]),["Поля","только что",message.trim()]]});
          setMessage("");setNotice("Ответ добавлен");
          requestAnimationFrame(()=>list.current?.scrollTo(0,list.current.scrollHeight));
        }}>
          <input ref={input} placeholder="Написать ответ…" aria-label="Ответ" maxLength={800} value={message} onChange={e=>{setMessage(e.target.value);setNotice("")}}/>
          <button className={primary} aria-label="Отправить ответ">↑</button>
        </form>
      </> : <>
        <button className={primary+" my-2 self-end"} onClick={()=>setPanel("Новая ветка")}>＋ Новая ветка</button>
        <Navigation topics open={setPanel}/>
      </>}
    </div>
    <dialog ref={modal} className="topic-modal" data-sheet={panel==="Фильтры обсуждений"} aria-label={panel} onCancel={close}>
      <button className="absolute right-4 top-4 avatar" aria-label="Закрыть" onClick={close}>×</button>
      {panel==="Знакомство" ? <Welcome done={close}/> : <h2 className="text-title mb-5 pr-10">{panel}</h2>}
      {panel==="Фильтры обсуждений" && <>
        {groups.map(([label,...tags])=><fieldset key={label} className="mb-4">
          <legend className="mb-2 text-action">{label}</legend>
          <div className="flex flex-wrap gap-2">{tags.map(tag=><button className="filter" key={tag} aria-pressed={draft.includes(tag)} onClick={()=>setDraft(draft.includes(tag)?draft.filter(t=>t!==tag):[...draft,tag])}>{tag}</button>)}</div>
        </fieldset>)}
        <div className="flex gap-2">
          <button className={pale} onClick={()=>{reset();close()}}>Сбросить</button>
          <button className={primary+" grow"} onClick={()=>{setSelected(draft);setMode("success");close();list.current?.scrollTo(0,0)}}>Показать обсуждения</button>
        </div>
      </>}
      {panel==="Новая ветка" && <form className="space-y-3" onSubmit={e=>{
        e.preventDefault();
        const form=new FormData(e.currentTarget);
        const [title,body,topic]=["title","body","topic"].map(k=>String(form.get(k)).trim());
        if(!title||!body){setInvalid(true);return}
        const post={id:crypto.randomUUID(),title,body,label:topic,tags:[topic],author:"Поля",time:"только что"};
        setFeed([post,...feed]);close();reset();visit(post);setNotice("Ветка создана");
      }}>
        <label>Тема<select name="topic">{groups[0].slice(1).map(t=><option key={t}>{t}</option>)}</select></label>
        <label>Заголовок<input name="title" maxLength={100}/></label>
        <label>Ваш вопрос<textarea name="body" rows={4} maxLength={800}/></label>
        {invalid && <p role="alert">Заполните заголовок и вопрос</p>}
        <button className={primary}>Создать ветку</button>
      </form>}
      {panel==="Профиль врача" && <><Person name={doctor} time="Герпетолог"/><p className="mt-3">Специализация — рептилии</p></>}
      {panel==="Профиль" && <p>Поля · владелец питомцев</p>}
      {panel==="Питомцы" && <Link href="/">Бублик и Плюша · Перейти к трекерам →</Link>}
    </dialog>
  </main>;
}
