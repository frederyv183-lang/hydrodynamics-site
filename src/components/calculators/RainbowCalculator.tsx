"use client";

import { useState } from "react";

// Приближение Коши для видимого диапазона, длина волны в нм.
function waterN(lambdaNm: number): number {
  return 1.324 + 3000 / lambdaNm ** 2;
}

function primaryAngleDeg(n: number): number {
  const i = Math.asin(Math.sqrt((4 - n*n)/3));
  return (4*Math.asin(Math.sin(i)/n)-2*i)*180/Math.PI;
}

function secondaryAngleDeg(n: number): number {
  const i = Math.asin(Math.sqrt((9 - n*n)/8));
  return 180+(2*i-6*Math.asin(Math.sin(i)/n))*180/Math.PI;
}

// Соответствие длин волн и цветов
const wavelengths = [
  { nm: 400, color: "Фиолетовый" },
  { nm: 450, color: "Синий" },
  { nm: 480, color: "Голубой" },
  { nm: 510, color: "Зелёный" },
  { nm: 550, color: "Жёлто-зелёный" },
  { nm: 580, color: "Жёлтый" },
  { nm: 610, color: "Оранжевый" },
  { nm: 650, color: "Красный" },
  { nm: 700, color: "Тёмно-красный" }
];

export default function RainbowCalculator() {
  const [lambdaNm, setLambdaNm] = useState<number>(550);

  const n = waterN(lambdaNm);
  const thetaPrimary = primaryAngleDeg(n);
  const thetaSecondary = secondaryAngleDeg(n);

  // Проверки диапазонов
  const lambdaOk = lambdaNm >= 380 && lambdaNm <= 750;

  // Таблица дисперсии
  const table = wavelengths.map((w) => {
    const ni = waterN(w.nm);
    return {
      ...w,
      n: ni,
      theta: primaryAngleDeg(ni)
    };
  });

  return (
    <div className="space-y-6">
      {/* Вход */}
      <label className="block">
        <span className="text-sm font-medium text-slate-700">
          Длина волны λ, нм (380–750)
        </span>
        <input
          type="number"
          value={lambdaNm}
          step={5}
          min={380}
          max={750}
          onChange={(e) => setLambdaNm(Number(e.target.value))}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm
                     focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
        />
        {!lambdaOk && (
          <span className="mt-1 block text-xs text-red-600">
            Диапазон: 380…750 нм
          </span>
        )}
      </label>

      {/* Результаты */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-800">Результаты</h3>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-sm text-slate-600">n (при λ)</dt>
            <dd className="font-mono text-sm text-slate-900">{lambdaOk?n.toFixed(5):"—"}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-sm text-slate-600">θ главной радуги</dt>
            <dd className="font-mono text-sm font-semibold text-sky-700">
              {lambdaOk?thetaPrimary.toFixed(2)+"°":"—"}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-2 sm:col-span-2">
            <dt className="text-sm text-slate-600">θ вторичной радуги</dt>
            <dd className="font-mono text-sm text-slate-900">
              {!lambdaOk || isNaN(thetaSecondary) ? "—" : `${thetaSecondary.toFixed(2)}°`}
            </dd>
          </div>
        </dl>
      </div>

      {/* Таблица дисперсии */}
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-800">
          Дисперсия: зависимость от длины волны
        </h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2">λ, нм</th>
              <th className="py-2">Цвет</th>
              <th className="py-2 text-right">n</th>
              <th className="py-2 text-right">θ главной</th>
            </tr>
          </thead>
          <tbody>
            {table.map((row) => (
              <tr key={row.nm} className="border-b border-slate-100">
                <td className="py-1.5 font-mono text-slate-700">{row.nm}</td>
                <td className="py-1.5 text-slate-700">{row.color}</td>
                <td className="py-1.5 text-right font-mono text-slate-700">
                  {row.n.toFixed(5)}
                </td>
                <td className="py-1.5 text-right font-mono text-sky-700">
                  {row.theta.toFixed(2)}°
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        Углы отсчитываются от противосолнечной точки. Для каждого порядка
        выбирается свой угол падения i. Показатель преломления приближённо равен
        1,324 + 3000/λ² при λ в нм. Это учебная модель дисперсии.
      </p>
    </div>
  );
}