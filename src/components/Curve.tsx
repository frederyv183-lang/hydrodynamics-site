"use client";

import {useEffect,useState} from "react";
import dynamic from "next/dynamic";

import {usePathname} from "next/navigation";
import scenes from "./sceneMap";
const Lab=dynamic(()=>import("./Experiment"));
const Flow=dynamic(()=>import("./ContinuitySimulator"));
const Plot = dynamic(()=>import("./Plot"),{loading:()=> <p className="p-4">Строим график…</p>});

export default function Curve({id,label="Исследовать зависимость"}:{id:string;label?:string}){
  const [open,set]=useState(false);
  useEffect(()=>set(false),[id]);
  const scene=scenes[id];
  const path=usePathname();
  const [visible,show]=useState(false);
  const inline=path==="/theory";
  return <>
    {scene && !inline && <button className="mt-4 rounded-lg bg-teal-800 px-4 py-2 text-sm text-white" aria-expanded={visible} onClick={()=>show(!visible)}>{visible?"Скрыть опыт":"Открыть физический опыт"}</button>}
    {scene && (inline || visible) && (scene==="continuity"?<Flow/>:<Lab key={scene} slug={scene}/>)}
    <div className="my-4 min-w-0 overflow-hidden rounded-xl border border-teal-200 bg-white text-left text-sm font-normal text-slate-800">
    <button className="flex w-full items-center gap-3 bg-teal-50 px-4 py-3 text-left font-semibold text-teal-900 hover:bg-teal-100"
      aria-expanded={open} onClick={()=>set(!open)}>
      <svg aria-hidden width="23" height="22" viewBox="0 0 24 22" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 2v17h21M5 15l6-8 4 4 7-8"/></svg>
      {label}<span aria-hidden className="ml-auto">{open?"−":"+"}</span>
    </button>
    {open && <Plot key={id} id={id}/>}
  </div></>;
}
