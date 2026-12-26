"use client";
import {useState} from "react";

export default function MeanTest(){
  const [shift,setShift]=useState(3);
  const [strict,setStrict]=useState(false);
  const limit=strict?3.355:2.306;
  const fmt=(n:number)=>n.toLocaleString("ru-RU",{maximumFractionDigits:3});
  return <div className="mt-4 rounded-xl bg-slate-900 p-5 text-white">
    <h3 className="font-bold">Опыт с двумя периодами</h3>
    <p className="my-2">Меняйте среднюю температуру второго периода. Разброс в обоих периодах остаётся постоянным.</p>
    <label className="block">Сдвиг среднего Δ = {fmt(shift)} °C
      <input type="range" min="-5" max="5" step="0.1" value={shift} onChange={e=>setShift(+e.target.value)} className="mt-2 block w-full accent-teal-400"/>
    </label>
    {[0,shift].map((d,i)=><div key={i} className="my-3">
      <p className="text-sm">Период {i+1} · среднее {fmt(10+d)} °C</p>
      <div className="relative my-2 h-3 rounded bg-slate-700" aria-hidden="true">
        {[8,9,10,11,12].map(v=><span key={v} style={{left:((v+d-2)/16*100)+"%"}} className={"absolute h-3 w-3 -translate-x-1/2 rounded-full "+(v===10?"bg-amber-300":"bg-teal-300")}/>)}
      </div>
    </div>)}
    <div className="flex justify-between text-xs text-slate-300"><span>2 °C</span><span>10 °C</span><span>18 °C</span></div>
    <label className="my-4 flex gap-2"><input type="checkbox" checked={strict} onChange={e=>setStrict(e.target.checked)}/>Снизить α с 5 % до 1 %</label>
    <p aria-live="polite" className="font-semibold text-teal-200">|t| = {fmt(Math.abs(shift))} {Math.abs(shift)>limit?">":"<"} {fmt(limit)}. {Math.abs(shift)>limit?"Отвергаем H₀. Различие значимо.":"Недостаточно оснований отвергнуть H₀."}</p>
  </div>
}
