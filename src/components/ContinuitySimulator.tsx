'use client';

import { useRef, useEffect, useState, useCallback } from 'react';

// Тип для частицы
interface Particle {
  x: number;
  y: number;
  vx: number;
  radius: number;
  color: string;
}

export default function ContinuitySimulator() {
  const [paused,setPaused] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);

  // Параметры, управляемые пользователем
  const [density, setDensity] = useState(1.225); // кг/м³
  const [area1, setArea1] = useState(60);       // Условная площадь широкой части (в пикселях высоты)
  const [area2, setArea2] = useState(20);       // Условная площадь узкой части
  const [baseVelocity, setBaseVelocity] = useState(2); // Базовая скорость (пикселей за кадр)

  // Пересчет скорости во втором сечении (для отображения)
  // Q = v1 * A1 = v2 * A2 => v2 = v1 * (A1 / A2)
  const velocity2 = area2 > 0 ? baseVelocity * (area1 / area2) : 0;
  const massFlowRate = density * baseVelocity * area1 / 10000;

  // Функция инициализации/сброса частиц
  const initParticles = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: Particle[] = [];
    const {width,height} = canvas.getBoundingClientRect();
    const particleCount = 80; // Количество шариков

    for (let i = 0; i < particleCount; i++) {
      // Начальная позиция: левая часть трубы
      const x = Math.random() * width;
      // Y зависит от формы трубы в этой точке
      const localArea = interpolateArea(x, width, area1, area2);
      const yCenter = height / 2;
      const y = yCenter + (Math.random() - 0.5) * localArea;

      particles.push({
        x,
        y,
        vx: baseVelocity,
        radius: 3 + Math.random() * 2,
        color: `hsl(${200 + Math.random() * 40}, 70%, 60%)`,
      });
    }
    particlesRef.current = particles;
  }, [area1, area2, baseVelocity]);

  // Вспомогательная функция: интерполяция площади трубы в зависимости от X
  const interpolateArea = (x: number, width: number, a1: number, a2: number) => {
    // Труба сужается от x = width*0.3 до x = width*0.7
    const startX = width * 0.3;
    const endX = width * 0.7;
    if (x <= startX) return a1;
    if (x >= endX) return a2;
    const t = (x - startX) / (endX - startX);
    return a1 + (a2 - a1) * t;
  };

  // Основной цикл анимации
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Установка размера canvas с учетом DPI
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    // Инициализация частиц при первом запуске
    if (particlesRef.current.length === 0) {
      initParticles();
    }

    const animate = () => {
      // Очистка
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      const yCenter = height / 2;

      // --- Рисуем трубу ---
      ctx.beginPath();
      // Верхняя стенка
      ctx.moveTo(0, yCenter - area1);
      ctx.lineTo(width * 0.3, yCenter - area1);
      ctx.lineTo(width * 0.7, yCenter - area2);
      ctx.lineTo(width, yCenter - area2);
      // Нижняя стенка
      ctx.lineTo(width, yCenter + area2);
      ctx.lineTo(width * 0.7, yCenter + area2);
      ctx.lineTo(width * 0.3, yCenter + area1);
      ctx.lineTo(0, yCenter + area1);
      ctx.closePath();
      ctx.fillStyle = '#f1f5f9';
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.stroke();

      // --- Обновление и отрисовка частиц ---
      particlesRef.current.forEach((p) => {
        // Текущая локальная площадь (для определения границ)
        const localArea = interpolateArea(p.x, width, area1, area2);

        // Скорость зависит от площади: чем меньше площадь, тем выше скорость
        // v(x) = v0 * (A0 / A(x)). A0 = area1
        const speedFactor = area1 / Math.max(localArea, 1);
        p.vx = baseVelocity * speedFactor;

        // Движение
        if(!paused) p.x += p.vx * 0.5; // коэффициент замедления для плавности

        // Если частица вышла за пределы — возвращаем в начало
        if (p.x > width + 10) {
          p.x = -10;
          // Пересчет Y для новой позиции
          const newLocalArea = interpolateArea(0, width, area1, area2);
          p.y = yCenter + (Math.random() - 0.5) * newLocalArea * 0.9;
        }

        // Ограничиваем Y в пределах трубы (чтобы шарики не вылетали за стенки)
        const currentLocalArea = interpolateArea(p.x, width, area1, area2);
        p.y = yCenter + (p.y-yCenter)*currentLocalArea/localArea;
        const minY = yCenter - currentLocalArea + p.radius;
        const maxY = yCenter + currentLocalArea - p.radius;
        p.y = Math.max(minY, Math.min(maxY, p.y));

        // Рисуем шарик
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        // Легкая обводка для объема
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      if (!paused) animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    // Очистка при размонтировании
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [area1, area2, baseVelocity, initParticles, paused]);

  // Перезапуск симуляции при изменении параметров
  const handleReset = () => {
    setPaused(false);
    particlesRef.current = [];
    initParticles();
  };

  return (
    <div className="my-10 p-6 bg-white border border-gray-200 rounded-xl shadow-sm font-sans">
      <h3 className="text-xl font-bold text-gray-800 mb-2">
        Интерактивная визуализация: Уравнение неразрывности
      </h3>
      <p className="text-sm text-gray-500 mb-6">
        При постоянной плотности v₁A₁ = v₂A₂. Массовый расход равен ρv₁A₁. Площади переводятся из см² в м², размер канала на рисунке условный.
      </p>

      {/* Canvas для анимации */}
      <div className="w-full bg-slate-50 rounded-lg overflow-hidden border border-gray-200 mb-6 relative">
        <canvas
          ref={canvasRef}
          className="w-full h-64 block"
          style={{ display: 'block' }}
        />
        <div className="absolute top-2 left-2 text-xs font-mono bg-white/80 px-2 py-1 rounded text-gray-600">
          v₁ = {baseVelocity.toFixed(2)} м/с | v₂ = {velocity2.toFixed(2)} м/с
        </div>
      </div>

      {/* Панель управления */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Плотность (ρ), кг/м³
          </label>
          <input
            type="number" min="0" aria-label="Плотность, кг/м³"
            value={density}
            onChange={(e) => setDensity(Math.max(0,Number(e.target.value)))}
            step="any"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Вход (A₁)
          </label>
          <input
            type="range"
            aria-label="Площадь на входе" min="10"
            max="80"
            value={area1}
            onChange={(e) => setArea1(parseFloat(e.target.value))}
            className="w-full h-10"
          />
          <span className="text-xs text-gray-500">{area1} см²</span>
        </div>
        <div>
          <label className="block text-sm font-medium text-blue-700 mb-1">
            Выход (A₂)
          </label>
          <input
            type="range"
            aria-label="Площадь на выходе" min="5"
            max="80"
            value={area2}
            onChange={(e) => setArea2(parseFloat(e.target.value))}
            className="w-full h-10"
          />
          <span className="text-xs text-gray-500">{area2} см²</span>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Начальная скорость (v₁)
          </label>
          <input
            type="range"
            aria-label="Начальная скорость" min="0.5"
            max="5"
            step="0.1"
            value={baseVelocity}
            onChange={(e) => setBaseVelocity(parseFloat(e.target.value))}
            className="w-full h-10"
          />
          <span className="text-xs text-gray-500">{baseVelocity.toFixed(1)} м/с</span>
        </div>
      </div>

      {/* Результаты расчета */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
          <p className="text-xs text-blue-900">Скорость на выходе</p>
          <p className="text-lg font-bold text-blue-700">{velocity2.toFixed(2)} м/с</p>
        </div>
        <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
          <p className="text-xs text-indigo-900">Массовый расход (ṁ)</p>
          <p className="text-lg font-bold text-indigo-700">{massFlowRate.toPrecision(4)} кг/с</p>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 col-span-2 md:col-span-1">
          <p className="text-xs text-gray-600">Отношение площадей A₁/A₂</p>
          <p className="text-lg font-bold text-gray-800">
            {(area1 / Math.max(area2, 1)).toFixed(2)}
          </p>
        </div>
      </div>

      <button className="mt-4 mr-2 rounded-lg bg-teal-800 px-4 py-2 text-sm text-white" onClick={()=>setPaused(!paused)}>{paused?"Запустить":"Пауза"}</button>
      <button
        onClick={handleReset}
        className="mt-4 px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-gray-700"
      >
        🔄 Перезапустить частицы
      </button>
    </div>
  );
}