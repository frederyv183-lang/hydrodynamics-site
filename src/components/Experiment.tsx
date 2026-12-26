"use client";

import {useEffect,useRef,useState} from "react";
import Formula from "./ui/Formula";
import {experiment,tools,type Experiment as Spec} from "./experiments";

export default function Experiment({slug,custom}:{slug:string;custom?:Spec}){
  const lab=custom??experiment(slug);
  const defaults=()=>lab?.controls.map(c=>c[4])??[];
  const [values,setValues]=useState(defaults);
  const [running,play]=useState(false);
  const [revision,reset]=useState(0);
  const time=useRef(0);
  const canvas=useRef<HTMLCanvasElement>(null);
  const frame=lab?.calculate(values[0],values[1],values[2]);

  useEffect(()=>{play(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)},[]);
  useEffect(()=>{
    const el=canvas.current;
    const g=el?.getContext("2d");
    if(!el||!g||!frame)return;
    const pen=tools(g);
    let request=0,last=0;
    function draw(now:number){
      if(!g||!frame)return;
      if(last&&running)time.current+=Math.min(.08,(now-last)/1000);
      last=now;
      g.setTransform(2,0,0,2,0,0);
      pen.box(0,0,680,300,"#0a2038");
      for(let x=0;x<680;x+=34)pen.box(x,0,1,300,"#112e48");
      for(let y=0;y<300;y+=30)pen.box(0,y,680,1,"#112e48");
      frame.paint(pen,time.current);
      if(running)request=requestAnimationFrame(draw);
    }
    const observer=new IntersectionObserver(([entry])=>{
      cancelAnimationFrame(request);
      last=0;
      if(entry.isIntersecting)draw(performance.now());
    });
    observer.observe(el);
    return ()=>{observer.disconnect();cancelAnimationFrame(request)};
  },[frame,running,revision]);
  if(!lab||!frame)return null;
  return <section className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div className="p-5">
      <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Интерактивная визуализация</span>
      <h2 className="mt-1 text-xl font-bold">{lab.title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{lab.note}</p>
      {lab.math && <div className="overflow-x-auto"><Formula display latex={lab.math}/></div>}
    </div>
    <canvas ref={canvas} width="1360" height="600" role="img" aria-label={lab.title} className="block w-full bg-slate-900"/>
    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 px-4 py-2 text-sm">
      <span className="text-xs text-slate-600">Условный масштаб анимации</span>
      <div className="flex gap-2">
        <button className="rounded-lg bg-teal-800 px-4 py-2 text-white" onClick={()=>play(!running)}>{running?"Пауза":"Запустить"}</button>
        <button className="rounded-lg border bg-white px-3 py-2" onClick={()=>{time.current=0;setValues(defaults());reset(n=>n+1)}}>Сброс</button>
      </div>
    </div>
    <div className="grid gap-5 p-5 sm:grid-cols-2">
      {lab.controls.map(([name,min,max,step],i)=><label key={name} className="text-sm font-medium">
        <span className="flex justify-between gap-2">{name}<strong className="text-teal-800">{values[i].toLocaleString("ru-RU")}</strong></span>
        <input aria-label={name} type="range" min={min} max={max} step={step} value={values[i]} className="mt-2 h-6 w-full accent-teal-700"
          onChange={e=>{const n=Number(e.target.value);setValues(old=>old.map((v,j)=>j===i?n:v))}}/>
      </label>)}
    </div>
    <dl aria-live="polite" className="grid gap-2 px-5 pb-5 sm:grid-cols-2">
      {Object.entries(frame.results).map(([name,value])=><div key={name} className="rounded-xl bg-teal-50 p-3">
        <dt className="text-xs text-teal-900">{name}</dt><dd className="font-bold text-teal-800">{value}</dd>
      </div>)}
    </dl>
  </section>;
}
