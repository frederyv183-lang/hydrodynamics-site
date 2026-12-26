"use client";
import Curve from "@/components/Curve";


import React from "react";
import { BlockMath, InlineMath } from "react-katex";
import { theorySections } from "@/data/theory";

export default function TheoryPage() {
  return (
    <div className="space-y-10">
      <section className="text-center mb-10">
        <h1 className="text-3xl font-bold text-brand-900 sm:text-4xl">
          Теоретическая база
        </h1>
        <p className="mx-auto mt-4 max-w-3xl text-lg text-slate-600">
          Законы, формулировки и физические закономерности, используемые в расчетах проекта.
        </p>
      </section>

      <div className="space-y-8">
        {theorySections.map((section) => (
          <div
            key={section.id}
            id={section.id}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-start gap-4">
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-bold text-brand-800 mb-3">
                  {section.title}
                </h2>
                <p className="text-slate-600 mb-6 leading-relaxed">
                  {section.description}
                </p>

                {/* Блок с формулой */}
                <div className="bg-slate-50 rounded-lg p-5 border border-slate-100 overflow-x-auto mb-6">
                  <BlockMath math={section.formula} />
                </div>

                <Curve id={section.id==="continuity-equation"?"continuity-equation":section.id==="bernoulli-equation"?"theory-bernoulli":section.id==="reynolds-number"?"reynolds":section.id}/>
                {/* Расшифровка переменных */}
                {section.variables && section.variables.length > 0 && (
                  <div className="bg-blue-50/50 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-brand-900 mb-2 uppercase tracking-wider">
                      Где:
                    </h3>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {section.variables.map((v, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="min-w-[30px] inline-block">
                            <InlineMath math={v.symbol} />
                          </span>
                          <span>— {v.description}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}