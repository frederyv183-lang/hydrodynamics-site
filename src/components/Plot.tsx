"use client";

import {useEffect,useState} from "react";
import {curves,links} from "./curves";

const fmt=(n:number)=>Math.abs(n)<1e-14?"0":n.toLocaleString("ru-RU",{maximumSignificantDigits:4,notation:Math.abs(n)<.001||Math.abs(n)>=1e5?"scientific":"standard"});
export default function Plot({id}:{id:string}){
  const [name,index]=id.split(":");
  const spec=curves[index===undefined?name:links[name]?.[Number(index)]];
  const [x,setX]=useState(spec?.x[3]);
  const [k,setK]=useState(spec?.k?.[3]??0);
  const [run,setRun]=useState(false);
  useEffect(()=>{
    if(!run||!spec)return;
    const [,lo,hi,,step]=spec.x;
    const increment=step*Math.max(1,Math.round((hi-lo)/step/100));
    const timer=setInterval(()=>setX(v=>v>=hi?lo:Math.min(hi,+(v+increment).toFixed(8))),spec.discrete?550:75);
    return ()=>clearInterval(timer);
  },[run,spec]);
  if(!spec)return <p>Пример недоступен</p>;
  const {x:[axis,a,b,start,h],y,f,note,discrete}=spec;
  const n=discrete?Math.round((b-a)/h):160;
  const xs=Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
  const ys=xs.map(v=>f(v,k));
  const value=f(x,k);
  let min=Math.min(...ys,value),max=Math.max(...ys,value);
  if(min===max){min-=1;max+=1}
  const X=(v:number)=>98+430*(v-a)/(b-a);
  const Y=(v:number)=>192-164*(v-min)/(max-min);
  function pick(px:number,el:SVGSVGElement){
    const bounds=el.getBoundingClientRect();
    const u=((px-bounds.left)/bounds.width*570-98)/430;
    setRun(false);setX(Math.max(a,Math.min(b,+(a+h*Math.round(u*(b-a)/h)).toFixed(8))));
  }
  return <div className="space-y-4 p-4">
    <p className="leading-6">{note}</p>
    <div className="rounded-xl bg-[#0b2239] px-2 py-3 text-white">
      <div className="flex flex-wrap justify-between gap-2 px-2 font-semibold"><span>{y}</span><output className="text-teal-200">{fmt(value)}</output></div>
      <svg className="w-full cursor-crosshair touch-pan-y select-none" viewBox="0 0 570 238" role="img" aria-label={y+" в зависимости от "+axis}
        onPointerDown={ev=>{ev.currentTarget.setPointerCapture(ev.pointerId);pick(ev.clientX,ev.currentTarget)}}
        onPointerMove={ev=>{if(ev.currentTarget.hasPointerCapture(ev.pointerId))pick(ev.clientX,ev.currentTarget)}}>
        {[0,1,2,3,4].map(i=>{
          const v=min+(max-min)*i/4;
          return <g key={i}><line x1="98" x2="528" y1={Y(v)} y2={Y(v)} stroke="#33516b"/>
            <text fill="#cbdbe8" textAnchor="end" fontSize="16" x="90" y={Y(v)+5}>{fmt(v)}</text></g>
        })}
        {min<0&&max>0&&<path d={"M98 "+Y(0)+"h430"} stroke="#abc1d2" strokeDasharray="4 4"/>}
        <polyline fill="none" stroke="#52e2cb" strokeWidth="3" points={xs.map((v,i)=>X(v)+","+Y(ys[i])).join(" ")}/>
        {discrete&&xs.map((v,i)=><circle key={i} cx={X(v)} cy={Y(ys[i])} r="4" fill="#52e2cb"/>)}
        {[a,(a+b)/2,b].map(v=><text key={v} x={X(v)} y="222" fontSize="17" textAnchor="middle" fill="#dbeafe">{fmt(v)}</text>)}
        <path d={"M"+X(x)+" 17V194"} stroke="#ffc46b" strokeDasharray="4 3"/>
        <circle cx={X(x)} cy={Y(value)} r="6" fill="#ffc46b" stroke="white" strokeWidth="2"/>
      </svg>
      <div className="text-center text-xs text-slate-200">{axis}</div>
    </div>
    {[spec.x,...(spec.k?[spec.k]:[])].map(([title,lo,hi,,step],i)=><label className="block" key={i}>
      <span className="flex justify-between gap-2">{title}<strong>{fmt(i?k:x)}</strong></span>
      <input className="block h-8 w-full accent-teal-700" aria-label={title} type="range" min={lo} max={hi} step={step} value={i?k:x}
        onChange={ev=>{setRun(false);(i?setK:setX)(Number(ev.target.value))}}/>
    </label>)}
    <div className="flex flex-wrap gap-2">
      <button className="rounded-lg bg-teal-800 px-3 py-2 font-medium text-white" onClick={()=>setRun(!run)}>{run?"Пауза":"Запустить обход"}</button>
      <button className="rounded-lg border px-3 py-2" onClick={()=>{setRun(false);setX(start);setK(spec.k?.[3]??0)}}>Сброс</button>
    </div>
    <details><summary className="cursor-pointer text-teal-800">Таблица значений</summary>
      <table className="mt-2 w-full text-left tabular-nums"><thead><tr><th>{axis}</th><th>{y}</th></tr></thead>
        <tbody>{xs.map((v,i)=>discrete||i%16===0?<tr key={i} className="border-t"><td>{fmt(v)}</td><td>{fmt(ys[i])}</td></tr>:null)}</tbody>
      </table>
    </details>
  </div>;
}
