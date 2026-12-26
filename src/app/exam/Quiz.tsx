"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import blocks from "./questions.json";
import {generate} from "./quizBank";

type Attempt={variant:number;tasks:ReturnType<typeof generate>;answers:string[];checked:boolean;best:number};
function fresh(block:number,variant:number,best=0):Attempt{
 const tasks=generate(block,variant);
 return {tasks,variant,best,checked:false,answers:tasks.map(()=>"")};
}
const primary="rounded-xl bg-teal-800 px-5 py-3 font-semibold text-white hover:bg-teal-900";
export default function Quiz({block}:{block:number}){
 const key="hydro-quiz-v1-"+block;
 const [state,set]=useState<Attempt>();
 const [temporary,warn]=useState(false);
 const [confirm,ask]=useState(false);
 useEffect(()=>{
  let saved:Attempt|undefined;
  try{saved=JSON.parse(localStorage.getItem(key)||"null")}catch{warn(true)}
  set(saved?.tasks?.length&&saved.answers?.length===saved.tasks.length?saved:fresh(block,1));
 },[key,block]);
 useEffect(()=>{
  if(state)try{localStorage.setItem(key,JSON.stringify(state))}catch{warn(true)}
 },[state,key]);
 if(!state)return <p>Подготовка заданий…</p>;
 const {answers,tasks,checked,variant,best}=state;
 const total=tasks.length,filled=answers.filter(Boolean).length;
 const score=tasks.filter((q,i)=>answers[i]===q.correct).length;
 const pct=Math.round(score/total*100);
 const theme=blocks[block-1];
 function top(){window.scrollTo(0,0)}
 function restart(){set(fresh(block,variant+1,best));ask(false);top()}
 function go(i:number){document.getElementById("task-"+i)?.scrollIntoView({block:"start"})}
 return <div className="mx-auto max-w-3xl space-y-5">
  <Link className="text-sm font-semibold text-teal-800" href={"/exam#"+block+"-1"}>← Вернуться к материалам блока</Link>
  <div className="rounded-2xl bg-slate-900 p-6 text-white">
   <p className="text-sm font-semibold text-teal-300">Проверочный тест · Блок {block} · Вариант {variant}</p>
   <h1 className="my-3 text-2xl font-bold">{theme.name}</h1>
   <p className="text-sm text-slate-200">{total} заданий · Один ответ на вопрос · 1 балл за верный ответ</p>
   {block===3&&<p className="mt-2 text-sm">Включены семь отдельных заданий по уравнениям атмосферы.</p>}
   <p className="mt-3 text-sm text-slate-300">{temporary?"Сохранение в браузере недоступно.":"Ответы сохраняются в этом браузере."}</p>
  </div>
  {checked&&<section role="status" className="space-y-3 rounded-xl border border-teal-200 bg-teal-50 p-5">
   <h2 className="text-2xl font-bold">{score} из {total} · {pct}%</h2>
   <p>Лучший результат по блоку — {best}%. {score===total?"Все ответы верны!":"Ниже — пояснения и ссылки для повторения."}</p>
   <button className={primary} onClick={restart}>Сгенерировать новый вариант</button>
  </section>}
  <nav aria-label="Задания теста" className="sticky top-0 z-10 rounded-xl border bg-white p-3 shadow-sm">
   <div className="mb-2 flex justify-between text-sm font-medium"><span>{checked?"Разбор ответов":"Отвечено "+filled+" из "+total}</span>
   {!checked&&<button className="text-teal-800 underline" onClick={()=>filled?ask(true):restart()}>Новый вариант</button>}</div>
   {confirm&&<div className="mb-3 rounded-lg bg-amber-50 p-3 text-sm">Текущие ответы будут сброшены.
    <button className="mx-3 font-bold" onClick={restart}>Заменить вариант</button><button onClick={()=>ask(false)}>Отмена</button></div>}
   <div className="flex flex-wrap gap-1">{tasks.map((q,i)=>{
    const ok=answers[i]===q.correct;
    return <button key={i} onClick={()=>go(i)} className={"min-w-8 rounded-md p-1 text-sm "+(checked?(ok?"bg-teal-100 text-teal-900":"bg-red-100 text-red-900"):answers[i]?"bg-teal-700 text-white":"bg-slate-100")}>{i+1}{checked?(ok?" ✓":" ×"):""}</button>
   })}</div>
  </nav>
  {tasks.map((q,i)=><section id={"task-"+i} key={variant+"-"+i} className="scroll-mt-56 rounded-2xl border bg-white p-4 sm:p-6">
   <fieldset><legend className="mb-4 font-semibold leading-6"><span className="mr-2 text-teal-700">{i+1}.</span>{q.prompt}</legend>
   <div className="grid gap-2 sm:grid-cols-2">{q.choices.map(c=>{
    const active=answers[i]===c;
    return <label key={c} className={"flex items-start gap-3 rounded-xl border p-3 text-sm "+(checked&&c===q.correct?"border-teal-500 bg-teal-50":checked&&active?"border-red-400 bg-red-50":active?"border-teal-600 bg-teal-50":checked?"":"cursor-pointer hover:bg-slate-50")}>
     <input className="mt-1 accent-teal-700" name={"answer-"+i} type="radio" checked={active} disabled={checked} onChange={()=>set({...state,answers:answers.map((a,j)=>j===i?c:a)})}/>
     {c}</label>
   })}</div></fieldset>
   {checked&&<div className="mt-4 space-y-2 border-t pt-4 text-sm">
    <strong className={answers[i]===q.correct?"text-teal-800":"text-red-800"}>{answers[i]===q.correct?"Верно":"Ошибка. Правильный ответ — "+q.correct}</strong>
    <p>{q.why}</p>
    <Link className="block text-teal-800 underline" href={"/exam#"+q.id}>Повторить тему «{theme.items.find(t=>t.number===Number(q.id.split("-")[1]))?.title}»</Link>
   </div>}
  </section>)}
  {checked?<button className={primary} onClick={restart}>Следующий вариант</button>:
   <button className={primary} onClick={()=>{
    if(filled<total){go(answers.indexOf(""));return}
    ask(false);set({...state,checked:true,best:Math.max(best,pct)});top()
   }}>{filled<total?"К пропущенному заданию · осталось "+(total-filled):"Проверить ответы"}</button>}
 </div>
}
