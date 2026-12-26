"use client";

import { useState } from "react";
import type blocks from "./questions.json";

type Item = typeof blocks[number]["items"][number];
const fmt = (n: number) => Number(n.toFixed(4)).toString().replace(".", ",");

export default function Graph({ item, bars }: { item: Item; bars: boolean }) {
  const { xs, ys, x, y } = item;
  const [i, select] = useState(0);
  const low = Math.min(...ys, ...(bars ? [0] : []));
  const high = Math.max(...ys);
  const X = (j: number) => 70 + 348 * (xs[j] - xs[0]) / (xs[xs.length - 1] - xs[0]);
  const Y = (v: number) => 182 - 146 * (v - low) / (high - low);
  return (
    <figure className="rounded-2xl border bg-white p-3 sm:p-5">
      <figcaption className="flex flex-wrap justify-between gap-1 text-sm font-semibold">
        <span>{y}</span><span className="font-normal text-slate-500">Учебные данные</span>
      </figcaption>
      <svg viewBox="0 0 456 230" className="mx-auto w-full max-w-xl" role="img" aria-label={y + " по оси Y, " + x + " по оси X. Значения приведены в таблице."}>
        {[0,1,2,3,4].map(k => {
          const v = low + k * (high - low) / 4;
          return <g key={k}>
            <line x1="52" x2="438" y1={Y(v)} y2={Y(v)} stroke="#dbe5ed" />
            <text x="46" y={Y(v)+4} textAnchor="end" fontSize="13" fill="#475569">{fmt(v)}</text>
          </g>;
        })}
        {low < 0 && <line x1="52" x2="438" y1={Y(0)} y2={Y(0)} stroke="#64748b" strokeDasharray="4 4"/>}
        {!bars && <polyline points={ys.map((v,j)=>X(j)+","+Y(v)).join(" ")} fill="none" stroke="#02778b" strokeWidth="3" />}
        {xs.map((v,j) => <g key={v} onClick={()=>select(j)} className="cursor-pointer">
          <rect x={X(j)-15} y="14" width="30" height="194" fill="transparent"/>
          {bars ? <rect x={X(j)-12} width="24" y={Y(ys[j])} height={182-Y(ys[j])} rx="3" fill={i===j?"#c2410c":"#02778b"}/> :
            <circle cx={X(j)} cy={Y(ys[j])} r={i===j?7:5} fill={i===j?"#c2410c":"#02778b"} stroke="white" strokeWidth="2"/>}
          <text x={X(j)} y="202" textAnchor="middle" fontSize="14" fill="#334155">{fmt(v)}</text>
        </g>)}
        <text x="244" y="226" textAnchor="middle" fontSize="14">{x}</text>
      </svg>
      <input type="range" min="0" max={xs.length-1} value={i} onChange={e=>select(Number(e.target.value))} aria-label="Точка графика" className="w-full accent-orange-700"/>
      <output className="block text-center text-sm font-semibold text-orange-800">{x} = {fmt(xs[i])} · {y} = {fmt(ys[i])}</output>
      <details className="mt-3 text-sm"><summary className="cursor-pointer text-teal-800">Таблица значений</summary>
        <table className="mt-2 w-full text-left tabular-nums"><thead><tr><th>{x}</th><th>{y}</th></tr></thead>
          <tbody>{xs.map((v,j)=><tr className={j===i?"bg-orange-50":"border-t"} key={v}><td>{fmt(v)}</td><td>{fmt(ys[j])}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
