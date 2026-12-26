import Link from "next/link";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";
import Chart from "@/components/ui/Chart";
import DragVsSpeedChart from "@/components/charts/DragVsSpeedChart";
import ReRegimeChart from "@/components/charts/ReRegimeChart";
import { formulas } from "@/data/formulas";
import { models } from "@/data/models";
import { sections as atmosphereSections } from "@/data/atmosphere";

const sections = [
  {
    href: "/exam",
    title: "Экзамен",
    description: "27 вопросов и дополнение по трём дисциплинам с графиками и самопроверкой.",
    badge: "Подготовка"
  },
  {
    href: "/formulas",
    title: "Формулы",
    description: "Справочник по формулам гидродинамики с пояснениями.",
    badge: "Справочник"
  },
  {
    href: "/models",
    title: "Модели",
    description: "Описание математических моделей: от мелкой воды до турбулентности.",
    badge: "Теория"
  },
  {
    href: "/calculators",
    title: "Калькуляторы",
    description: "Интерактивные расчёты: число Рейнольдса, влажность, потери напора.",
    badge: "Инструменты"
  },
  {
    href: "/atmosphere",
    title: "Физика атмосферы",
    description: "Курс по учебнику Матвеева: от состава атмосферы до радиации и термодинамики.",
    badge: "Курс"
  }
];

export default function HomePage() {
  return (
    <div className="space-y-14">
      <section className="text-center">
        <h1 className="text-4xl font-bold text-brand-900 sm:text-5xl">
          Гидродинамика
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Справочник формул, описание моделей и калькуляторы для расчётов.
        </p>
      </section>

      <Section title="Разделы">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((s) => (
            <Card
              key={s.href}
              href={s.href}
              title={s.title}
              description={s.description}
              badge={s.badge}
            />
          ))}
        </div>
      </Section>

      <Section
        title="Визуализация"
        action={
          <Link
            href="/calculators"
            className="text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            Все калькуляторы →
          </Link>
        }
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <Chart
            title="Режимы течения по числу Рейнольдса"
            description="Ламинарный (Re < 2300), переходный (2300–4000), турбулентный (Re > 4000)."
          >
            <ReRegimeChart />
          </Chart>
          <Chart
            title="Сила сопротивления vs скорость"
            description="F_d = ½·C_d·ρ·v²·A для трёх форм (A = 0.01 м², ρ = 1000 кг/м³)."
          >
            <DragVsSpeedChart />
          </Chart>
        </div>
      </Section>

      <Section
        title="Популярные формулы"
        action={
          <Link
            href="/formulas"
            className="text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            Все формулы →
          </Link>
        }
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {formulas.slice(0, 3).map((f) => (
            <Card
              key={f.slug}
              href={`/formulas/${f.slug}`}
              title={f.title}
              description={f.short}
              badge={f.category}
            />
          ))}
        </div>
      </Section>

      <Section
        title="Модели"
        action={
          <Link
            href="/models"
            className="text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            Все модели →
          </Link>
        }
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {models.slice(0, 3).map((m) => (
            <Card
              key={m.slug}
              href={`/models/${m.slug}`}
              title={m.title}
              description={m.short}
              badge={m.category}
            />
          ))}
        </div>
      </Section>

      <Section
        title="Физика атмосферы"
        action={
          <Link
            href="/atmosphere"
            className="text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            Все разделы курса →
          </Link>
        }
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {atmosphereSections.slice(0, 3).map((s) => (
            <Card
              key={s.slug}
              href={`/atmosphere/${s.slug}`}
              title={s.title}
              description={s.short}
              badge={s.matveevChapter}
            />
          ))}
        </div>
      </Section>
    </div>
  );
}
