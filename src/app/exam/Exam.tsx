"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Experiment from "@/components/Experiment";
import labs from "./labs";
import SevenEquations from "./SevenEquations";
import Formula from "@/components/ui/Formula";
import Surface, { scenes, type SceneId } from "./Surface";
import Graph from "./Graph";
import blocks from "./questions.json";

const sources = [
  [["ВМО · Оптическая дальность", "https://space.oscar.wmo.int/variables/view/meteorological_optical_range_mor_surface"]],
  [["Росгидромет · Каталог", "https://eip.meteo.ru/services"], ["NOAA · Архивы", "https://www.ncei.noaa.gov/access/search/dataset-search/"], ["MapInfo Pro", "https://help.precisely.com/r/t/1031444715/2023-12-31/MapInfo-Pro/pub/Latest/en-US/MapInfo-Pro-User-Guide/Reviewing-MapInfo-Pro-Features?contentId=qMc5_ji9ml9nQjuTHf0d9A"]],
  [["ECMWF · Усвоение данных", "https://www.ecmwf.int/en/about/media-centre/focus/2025/fact-sheet-earth-system-data-assimilation"], ["ECMWF · AIFS", "https://confluence.ecmwf.int/spaces/UDOC/pages/599165902/AIFS%2BFAQ%2BHow%2Bdoes%2Bthe%2BAIFS%2Bwork"]]
];
const all = blocks.flatMap((block,b)=>block.items.map(q=>({...q,b,id:(b+1)+"-"+q.number})));
const storage = "hydro-exam-2024";
const norm = (s:string)=>s.toLowerCase().replace(/ё/g,"е");

export default function Exam() {
  const [id,setId] = useState(all[0].id);
  const [query,search] = useState("");
  const [done,mark] = useState<string[]>([]);
  const [temporary,warn] = useState(false);
  useEffect(()=>{
    function read(){
      const key = location.hash.slice(1);
      setId(all.find(q=>q.id===key)?.id ?? all[0].id);
      search("");
    }
    read();
    try {
      const saved = JSON.parse(localStorage.getItem(storage) || "[]");
      if(Array.isArray(saved)) mark(all.filter(q=>saved.includes(q.id)).map(q=>q.id));
    } catch { warn(true); }
    window.addEventListener("hashchange",read);
    return ()=>window.removeEventListener("hashchange",read);
  },[]);
  const index = all.findIndex(q=>q.id===id);
  const q = all[index];
  const list = all.filter(t=>query.trim() ? norm([t.title,t.question,t.answer,t.more,t.id==="3-6"?"Кориолис влага гидротермодинамика законы сохранения вертикальное движение термодинамика неразрывность":""].join(" ")).includes(norm(query.trim())) : t.b===q.b);
  function open(key:string,scroll=true){
    if(key!==id) history.pushState(null,"","#"+key);
    setId(key);
    search("");
    if(scroll) document.getElementById("answer")?.scrollIntoView();
  }
  function toggle(){
    const updated = done.includes(id)?done.filter(k=>k!==id):[...done,id];
    mark(updated);
    try { localStorage.setItem(storage,JSON.stringify(updated)); } catch { warn(true); }
  }
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-sm text-slate-500">МАП-М23-1 · ПМ-М23-1-1 · 2024</p>
        <h1 className="text-3xl font-bold tracking-tight">Государственный экзамен</h1></div>
      <div className="text-sm">Повторено {done.length} из {all.length}
        <progress value={done.length} max={all.length} className="mt-1 block h-2 accent-teal-700" aria-label="Прогресс повторения"/>
        {temporary && <p>Прогресс доступен только на этой странице.</p>}
      </div>
    </div>
    <div className="grid gap-3 md:grid-cols-3">
      {blocks.map((block,b)=><button key={b} aria-pressed={q.b===b} onClick={()=>open((b+1)+"-1",false)}
        className={"rounded-2xl border p-4 text-left transition "+(q.b===b?"border-slate-900 bg-slate-900 text-white":"bg-white hover:border-teal-600")}>
        <span className={"text-xs font-semibold uppercase tracking-wider "+(q.b===b?"text-teal-300":"text-teal-700")}>Блок 0{b+1} · {b===2?"9 вопросов + дополнение":block.items.length+" вопросов"}</span>
        <span className="mt-1 block font-semibold">{block.name}</span>
      </button>)}
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4">
      <div><h2 className="font-bold text-teal-950">Проверочный тест · Блок {q.b+1}</h2>
      <p className="text-sm text-teal-900">{q.b===2?17:blocks[q.b].items.length} заданий · Новые варианты и разбор ошибок</p></div>
      <Link href={"/exam/test/"+(q.b+1)} className="rounded-xl bg-teal-800 px-5 py-3 font-semibold text-white hover:bg-teal-900">Открыть тест →</Link>
    </div>
    {q.b===1 && <Link href="/exam/statistics" className="block rounded-2xl border border-teal-200 bg-white p-4 hover:border-teal-600">
      <strong className="block text-teal-900">Теоретический материал →</strong>
      <span className="text-sm text-slate-600">Основные формулы и критерии · 13 примеров с решениями · Интерактивный опыт</span>
    </Link>}
    <nav aria-label="Практикум 3D" className="flex flex-wrap items-center gap-2 text-sm">
      <strong className="mr-1 text-slate-700">Практикум 3D</strong>
      {(Object.keys(scenes) as SceneId[]).map(key=><button key={key} onClick={()=>open(key)} aria-pressed={key===id}
        className="rounded-full border border-teal-200 bg-white px-3 py-1.5 text-teal-800 hover:bg-teal-50 aria-pressed:bg-teal-800 aria-pressed:text-white">{scenes[key].name}</button>)}
    </nav>
    <div className="grid items-start gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
      <aside className="min-w-0 rounded-2xl border bg-white p-3">
        <input type="search" placeholder="Поиск по трём блокам" aria-label="Поиск по трём блокам" value={query} onChange={e=>search(e.target.value)} className="mb-2 w-full rounded-lg border p-2 text-sm"/>
        {!query && q.b===2 && <p className="p-2 text-xs text-slate-500">№ 6 — дополнительный материал к исходным вопросам.</p>}
        <nav aria-label="Вопросы" className="max-h-56 overflow-auto lg:max-h-[70vh]">
          {!list.length && <p className="p-3 text-sm">Совпадений нет. Попробуйте другое слово.</p>}
          {list.map(t=><button key={t.id} aria-current={id===t.id?"true":undefined} onClick={()=>open(t.id)}
            className={"flex w-full gap-2 rounded-lg p-2.5 text-left text-sm "+(id===t.id?"bg-teal-50 font-semibold text-teal-900":"hover:bg-slate-50")}>
            <span className="text-teal-700">{query?t.id:t.number+"."}</span>{t.title}{t.id in scenes && <span className="text-xs font-bold text-teal-700">3D</span>}{done.includes(t.id)&&" ✓"}</button>)}
        </nav>
      </aside>
      <article id="answer" className="min-w-0 scroll-mt-4 space-y-5 rounded-2xl border bg-white p-4 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-teal-800">
          <span>Блок {q.b+1} / {id==="3-6"?"Дополнение № 6":"Вопрос "+q.number}</span>
          <label className="cursor-pointer"><input type="checkbox" className="mr-2 accent-teal-700" checked={done.includes(id)} onChange={toggle}/>Повторено</label>
        </div>
        <section key={id} className="space-y-4 leading-7 text-slate-700">
          <h2 className="text-xl font-bold leading-snug text-slate-900 sm:text-2xl">{q.question}</h2>
          <p>{q.answer}</p><p>{q.more}</p>
          {id==="3-6" && <SevenEquations/>}
          <div className="rounded-xl bg-teal-50 p-4">
            <div className="overflow-x-auto"><Formula display latex={q.math}/></div>
            <p className="text-sm leading-6">{q.key}</p>
          </div>
          {id!=="3-6" && <Experiment key={id} slug={id==="1-4"?"dew":id==="1-5"?"balloon":id} custom={labs[id]}/>}
          {id in scenes && <Surface id={id as SceneId}/>}
          <h3 className="text-lg font-bold text-slate-900">Практика по графику</h3>
          <p>{q.task}</p>
          <Graph item={q} bars={["2-8","3-2"].includes(id)}/>
          <details className="rounded-xl bg-slate-50 p-4"><summary className="cursor-pointer font-semibold text-teal-800">Проверить ответ</summary><p className="mt-2">{q.solution}</p></details>
        </section>
        <div className="flex justify-between border-t pt-4 text-sm font-semibold text-teal-800">
          <button disabled={!index} className="disabled:opacity-30" onClick={()=>open(all[index-1].id)}>← Назад</button>
          <button onClick={()=>open(all[(index+1)%all.length].id)}>{index===all.length-1?"К началу":"Следующий вопрос"} →</button>
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-slate-600">Материалы блока
          {sources[q.b].map(([label,url])=><a key={url} className="underline" href={url} target="_blank" rel="noreferrer">{label}</a>)}
        </div>
      </article>
    </div>
  </div>;
}
