export interface TheorySection {
  id: string;
  title: string;
  description: string;
  formula: string; // LaTeX код
  variables?: { symbol: string; description: string }[];
}

export const theorySections: TheorySection[] = [
  {
    id: "continuity-equation",
    title: "Уравнение неразрывности",
    description: "Масса жидкости, втекающая в единицу объема за единицу времени, равна массе, вытекающей из него, плюс изменение массы внутри объема.",
    formula: "\\frac{\\partial \\rho}{\\partial t} + \\nabla \\cdot (\\rho \\vec{v}) = 0",
    variables: [
      { symbol: "\\rho", description: "плотность жидкости" },
      { symbol: "t", description: "время" },
      { symbol: "\\vec{v}", description: "вектор скорости" },
    ],
  },
  {
    id: "bernoulli-equation",
    title: "Уравнение Бернулли",
    description: "Для установившегося течения идеальной несжимаемой жидкости сумма статического, динамического и гидростатического давлений вдоль линии тока остается постоянной.",
    formula: "p + \\frac{1}{2} \\rho v^2 + \\rho g h = \\text{const}",
    variables: [
      { symbol: "p", description: "статическое давление" },
      { symbol: "v", description: "скорость потока" },
      { symbol: "h", description: "высота над уровнем отсчета" },
      { symbol: "g", description: "ускорение свободного падения" },
    ],
  },
  {
    id: "reynolds-number",
    title: "Число Рейнольдса",
    description: "Безразмерная величина, характеризующая соотношение между силами инерции и силами вязкости в потоке.",
    formula: "Re = \\frac{\\rho v d}{\\mu} = \\frac{v d}{\\nu}",
    variables: [
      { symbol: "d", description: "характерный линейный размер" },
      { symbol: "\\mu", description: "динамическая вязкость" },
      { symbol: "\\nu", description: "кинематическая вязкость" },
    ],
  },
  {
    id: "barometric-formula",
    title: "Барометрическая формула",
    description: "Зависимость атмосферного давления от высоты над уровнем моря (для изотермической атмосферы).",
    formula: "p(h) = p_0 \\exp\\left(-\\frac{\\rho_0 g h}{p_0}\\right)",
    variables: [
      { symbol: "p_0", description: "давление на уровне моря" },
      { symbol: "h", description: "высота" },
    ],
  },
];