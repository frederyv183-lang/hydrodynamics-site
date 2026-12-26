"use client";

import { useRef, useState } from "react";
import Formula from "@/components/ui/Formula";

const saturation = (t:number) => 6.112*Math.exp(17.67*t/(t+243.5));
export const scenes = {
  "1-4": {
    name:"Влажность воздуха", x:"T, °C", y:"e, гПа", z:"RH, %",
    bounds:[10,30,4,12], top:100, label:"Давление пара, гПа", min:4, max:12, initial:10,
    formula:String.raw`RH(T,e)=100\,e/e_s(T)`,
    value:(x:number,y:number)=>100*y/saturation(x),
    read:(p:number)=>"При 20 °C влажность равна "+(100*p/saturation(20)).toFixed(1)+" %",
    hint:"Белая линия показывает срез при выбранном давлении пара. Установите 10 гПа и сравните с графиком ниже. При нагреве вдоль линии влажность убывает."
  },
  "2-7": {
    name:"Пространственная корреляция", x:"Восток, км", y:"Север, км", z:"Корреляция",
    bounds:[-200,200,-200,200], top:1, label:"Радиус половинной корреляции, км", min:40,max:180,initial:100,
    formula:String.raw`\rho(x,y)=2^{-\sqrt{x^2+y^2}/L}`,
    value:(x:number,y:number,p:number)=>2**(-Math.hypot(x,y)/p),
    read:(p:number)=>"В 100 км от центра ρ = "+(2**(-100/p)).toFixed(2),
    hint:"В центре расположена опорная станция. Белое кольцо отмечает ρ = 0,5. Увеличьте L и проследите, как расширяется область сильной связи. Это пример изотропной модели, без подгонки к таблице."
  },
  "3-1": {
    name:"Перенос тёплой аномалии", x:"Восток, км", y:"Север, км", z:"ΔT, °C",
    bounds:[-6,18,-12,12], top:4,label:"Время, мин",min:0,max:40,initial:0,
    formula:String.raw`\Delta T=4\exp\left[-\frac{(x-0.3t)^2+y^2}{8}\right]`,
    value:(x:number,y:number,p:number)=>4*Math.exp(-((x-0.3*p)**2+y*y)/8),
    read:(p:number)=>"Центр прошёл "+(p*0.3).toFixed(1)+" км · максимум +4 °C",
    hint:"Ветер 5 м/с переносит поле на восток на 0,3 км за минуту. Белая линия проходит через центр. Перемещайте время и следите за вершиной. Без диффузии форма и амплитуда сохраняются."
  }
};
export type SceneId = keyof typeof scenes;
const rad = Math.PI/180;
const palette = ["#18468d","#126aa1","#008fa7","#0eb3ac","#59d6ac","#c0e78b","#ffe276","#ffa44f","#fb7049"];
const initial = {angle:32, tilt:31};

export default function Surface({id}:{id:SceneId}) {
  const s = scenes[id];
  const [p,setP] = useState(s.initial);
  const [view,setView] = useState(initial);
  const drag = useRef<{x:number;y:number;angle:number;tilt:number}>();
  const [a,b,c,d] = s.bounds;
  const co=Math.cos(view.angle*rad), si=Math.sin(view.angle*rad);
  const up=Math.sin(view.tilt*rad), front=Math.cos(view.tilt*rad);
  function project(x:number,y:number,z:number){
    const u=155*(2*(x-a)/(b-a)-1), v=155*(2*(y-c)/(d-c)-1);
    const depth=u*si+v*co;
    return {x:320+u*co-v*si,y:238-depth*up-(z/s.top-.25)*136*front,depth};
  }
  type Pt=ReturnType<typeof project>;
  const points=(pts:Pt[])=>pts.map(t=>t.x.toFixed(2)+","+t.y.toFixed(2)).join(" ");
  const n=32;
  const mesh=Array.from({length:n+1},(_,i)=>Array.from({length:n+1},(_,j)=>{
    const x=a+(b-a)*i/n,y=c+(d-c)*j/n,z=s.value(x,y,p);
    return {...project(x,y,z),z};
  }));
  const cells=mesh.slice(1).flatMap((row,i)=>row.slice(1).map((_,j)=>{
    const corners=[mesh[i][j],row[j],row[j+1],mesh[i][j+1]];
    const level=corners.reduce((sum,t)=>sum+t.z,0)/(4*s.top);
    return {corners,depth:corners[0].depth+corners[2].depth,color:palette[Math.round(level*8)]};
  })).sort((l,r)=>r.depth-l.depth);
  const slice=Array.from({length:129},(_,i)=>{
    const t=i/128;
    const x=id==="2-7"?p*Math.cos(t*2*Math.PI):a+t*(b-a);
    const y=id==="2-7"?p*Math.sin(t*2*Math.PI):id==="1-4"?p:0;
    return project(x,y,s.value(x,y,p));
  });
  const ends = [[a,(c+d)/2,s.x+" "+a],[b,(c+d)/2,s.x+" "+b],[(a+b)/2,c,s.y+" "+c],[(a+b)/2,d,s.y+" "+d]] as const;
  const rotate=(angle:number,tilt:number)=>setView({angle,tilt:Math.min(47,Math.max(18,tilt))});
  return <section className="overflow-hidden rounded-2xl bg-[#091d34] text-white">
    <div className="flex items-center justify-between gap-2 px-4 pt-4">
      <h3 className="font-bold"><span className="mr-2 text-teal-300">3D</span>{s.name}</h3>
      <button className="rounded-lg border border-slate-500 px-2 text-sm" onClick={()=>{setP(s.initial);setView(initial)}}>Сброс</button>
    </div>
    <div className="overflow-x-auto text-center text-sm text-slate-200"><Formula latex={s.formula} display/></div>
    <svg viewBox="0 0 640 470" role="img" aria-label={s.name+". Горизонтальные оси "+s.x+" и "+s.y+". Высота и цвет показывают "+s.z}
      className="w-full cursor-grab touch-none select-none active:cursor-grabbing"
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,...view}}}
      onLostPointerCapture={()=>{drag.current=undefined}}
      onPointerMove={e=>{const r=drag.current;if(r)rotate(r.angle+(e.clientX-r.x)*.5,r.tilt+(e.clientY-r.y)*.25)}}>
      {Array.from({length:9},(_,i)=>{
        const x=a+(b-a)*i/8,y=c+(d-c)*i/8;
        return <g key={i} stroke="#42627c" fill="none">
          <polyline points={points([project(x,c,0),project(x,d,0)])}/>
          <polyline points={points([project(a,y,0),project(b,y,0)])}/>
        </g>;
      })}
      {cells.map(({corners,color},i)=><polygon key={i} points={points(corners)} fill={color} stroke="#092946" strokeOpacity=".44" strokeWidth=".8"/>)}
      <polyline points={points(slice)} stroke="white" fill="none" strokeWidth="3" />
      {ends.map(([x,y,label])=>{
        const pt=project(x,y,0);
        return <text key={label} x={320+(pt.x-320)*1.32} y={265+(pt.y-265)*1.32} textAnchor="middle" fill="white" stroke="#091d34" strokeWidth="5" paintOrder="stroke" fontSize="18">{label}</text>;
      })}
    </svg>
    <div className="space-y-3 px-5 pb-5 text-sm">
      <div className="flex items-center gap-3"><span>{s.z}</span> 0 <div className="h-2 flex-1 rounded" style={{background:"linear-gradient(90deg,"+palette.join(",")+")"}}/>{s.top}</div>
      <div className="flex items-center justify-between gap-2 text-slate-300">
        <span>Поверните мышью или пальцем</span>
        <div className="flex gap-2">{[-1,1].map(k=><button key={k} className="rounded-lg bg-white/10 px-3 py-2 text-lg" aria-label={k<0?"Повернуть влево":"Повернуть вправо"} onClick={()=>rotate(view.angle+k*15,view.tilt)}>{k<0?"↶":"↷"}</button>)}</div>
      </div>
      <label className="block">{s.label} <strong className="float-right text-teal-300">{p}</strong>
        <input aria-label={s.label} className="mt-2 w-full accent-teal-400" type="range" min={s.min} max={s.max} value={p} onChange={e=>setP(+e.target.value)}/>
      </label>
      <output className="block font-semibold text-teal-300">{s.read(p).replace(".",",")}</output>
      <p className="leading-6 text-slate-200">{s.hint}</p>
    </div>
  </section>;
}
