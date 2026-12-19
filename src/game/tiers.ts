import { CrystalGeometry, CrystalTierMeta, InnerCutStyle, MAX_TIER, SkinId } from './types';

interface EpochSpec {
  name: string;
  hueStart: number;
  hueEnd: number;
  sat: number;
  light: number;
}

const EPOCHS: EpochSpec[] = [
  { name: 'Земные минералы', hueStart: 205, hueEnd: 175, sat: 62, light: 60 },
  { name: 'Морские самоцветы', hueStart: 172, hueEnd: 145, sat: 72, light: 54 },
  { name: 'Солнечный янтарь', hueStart: 46, hueEnd: 26, sat: 88, light: 56 },
  { name: 'Лесные изумруды', hueStart: 142, hueEnd: 105, sat: 74, light: 50 },
  { name: 'Небесные сапфиры', hueStart: 228, hueEnd: 198, sat: 82, light: 58 },
  { name: 'Сумеречные аметисты', hueStart: 282, hueEnd: 252, sat: 76, light: 62 },
  { name: 'Вулканические рубины', hueStart: 6, hueEnd: 342, sat: 84, light: 57 },
  { name: 'Звёздные цитрины', hueStart: 54, hueEnd: 36, sat: 92, light: 60 },
  { name: 'Опаловые призмы', hueStart: 332, hueEnd: 295, sat: 84, light: 64 },
  { name: 'Космический эфир', hueStart: 200, hueEnd: 48, sat: 90, light: 74 },
];

// 200 unique curated facet names (10 epochs x 20 facets)
const FACET_NAMES: string[] = [
  // 1-20: Земные минералы
  'Кварц', 'Берилл', 'Янтарь', 'Малахит', 'Лазурит',
  'Аметист', 'Гранат', 'Цитрин', 'Опал', 'Эфир',
  'Халцедон', 'Кальцит', 'Флюорит', 'Агат', 'Яшма',
  'Нефрит', 'Жадеит', 'Сердолик', 'Оникс', 'Авантюрин',
  // 21-40: Морские самоцветы
  'Аквамарин', 'Бирюза', 'Ларимар', 'Хризоколла', 'Амазонит',
  'Морганит', 'Танзанит', 'Иолит', 'Целестин', 'Апатит',
  'Турмалин', 'Индиголит', 'Параиба', 'Диоптаз', 'Лабрадор',
  'Перламутр', 'Коралл', 'Азурит', 'Кианит', 'Содалит',
  // 41-60: Солнечный янтарь
  'Гелиодор', 'Топаз', 'Империал', 'Сфалерит', 'Тигровый глаз',
  'Кошачий глаз', 'Соколиный глаз', 'Бычий глаз', 'Гиацинт', 'Спессартин',
  'Пирит', 'Марказит', 'Халькопирит', 'Рутил', 'Касситерит',
  'Барит', 'Селенит', 'Ангидрит', 'Доломит', 'Арагонит',
  // 61-80: Лесные изумруды
  'Изумруд', 'Хризолит', 'Перидот', 'Оливин', 'Хризоберилл',
  'Александрит', 'Тсаворит', 'Демантоид', 'Уваровит', 'Хромдиопсид',
  'Празем', 'Гелиотроп', 'Верделит', 'Пренит', 'Везувиан',
  'Серпентин', 'Молдавит', 'Тектит', 'Эпидот', 'Актинолит',
  // 81-100: Небесные сапфиры
  'Сапфир', 'Падпараджа', 'Звёздный сапфир', 'Шпинель', 'Бенитоит',
  'Еремеевит', 'Кордиерит', 'Дюмортьерит', 'Азурмалахит', 'Хауин',
  'Кавансит', 'Пентагонит', 'Шаттукит', 'Линарит', 'Брошантит',
  'Сидерит', 'Брусит', 'Вивианит', 'Анатаз', 'Брукит',
  // 101-120: Сумеречные аметисты
  'Чароит', 'Сугилит', 'Кунцит', 'Лепидолит', 'Пурпурит',
  'Стихитит', 'Фосфосидерит', 'Аметрин', 'Сиберит', 'Рубеллит',
  'Пейнит', 'Тааффеит', 'Мусгравит', 'Розовый берилл', 'Синхалит',
  'Корнерупин', 'Аксинит', 'Сфен', 'Титанит', 'Циркон',
  // 121-140: Вулканические рубины
  'Рубин', 'Альмандин', 'Пироп', 'Родолит', 'Родохрозит',
  'Родонит', 'Красная яшма', 'Киноварь', 'Реальгар', 'Аурипигмент',
  'Обсидиан', 'Снежный обсидиан', 'Радужный обсидиан', 'Базальт', 'Пемза',
  'Лавовый кварц', 'Огненный опал', 'Анделин', 'Гематит', 'Магнетит',
  // 141-160: Звёздные цитрины
  'Солнечный камень', 'Лунный камень', 'Беломорит', 'Адуляр', 'Ортоклаз',
  'Микроклин', 'Альбит', 'Олигоклаз', 'Андезин', 'Битовнит',
  'Анортит', 'Сподумен', 'Гидденит', 'Трифан', 'Петалит',
  'Поллуцит', 'Амблигонит', 'Эвклаз', 'Фенакит', 'Данбурит',
  // 161-180: Опаловые призмы
  'Чёрный опал', 'Болдер-опал', 'Гиалит', 'Кахолонг', 'Празопал',
  'Джиразоль', 'Благородный опал', 'Матричный опал', 'Арлекин', 'Фантом-кварц',
  'Волосатик', 'Горный хрусталь', 'Раухтопаз', 'Морион', 'Розовый кварц',
  'Зелёный кварц', 'Синий кварц', 'Клубничный кварц', 'Скандинавский кварц', 'Дымчатый агат',
  // 181-200: Космический эфир
  'Метеоритный никель', 'Ливийское стекло', 'Видманштет', 'Лонсдейлит', 'Муассанит',
  'Хондрит', 'Ахондрит', 'Палласит', 'Астероидный оливин', 'Звёздная пыль',
  'Туманность Ориона', 'Кварк-призма', 'Пульсар', 'Квазар', 'Магнетар',
  'Горизонт событий', 'Сингулярность', 'Свет Альфы', 'Кристалл Вечности', 'Абсолютный Эфир',
];

const INNER_CUTS: InnerCutStyle[] = ['radial', 'concentric', 'diamond', 'lattice', 'chevron', 'orbital'];

const FIRST_TEN_COLORS: Array<{ color: string; light: string; dark: string }> = [
  { color: '#94A3B8', light: '#E2E8F0', dark: '#475569' },
  { color: '#2DD4BF', light: '#99F6E4', dark: '#0F766E' },
  { color: '#F59E0B', light: '#FDE68A', dark: '#B45309' },
  { color: '#10B981', light: '#A7F3D0', dark: '#047857' },
  { color: '#3B82F6', light: '#BFDBFE', dark: '#1D4ED8' },
  { color: '#A855F7', light: '#E9D5FF', dark: '#6B21A8' },
  { color: '#EF4444', light: '#FECACA', dark: '#B91C1C' },
  { color: '#EAB308', light: '#FEF08A', dark: '#A16207' },
  { color: '#EC4899', light: '#FBCFE8', dark: '#9D174D' },
  { color: '#F8FAFC', light: '#FFFFFF', dark: '#CBD5E1' },
];

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (hue < 60) {
    r = c; g = x; b = 0;
  } else if (hue < 120) {
    r = x; g = c; b = 0;
  } else if (hue < 180) {
    r = 0; g = c; b = x;
  } else if (hue < 240) {
    r = 0; g = x; b = c;
  } else if (hue < 300) {
    r = x; g = 0; b = c;
  } else {
    r = c; g = 0; b = x;
  }

  const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function buildGeometry(tier: number): CrystalGeometry {
  if (tier <= 10) {
    const presets: CrystalGeometry[] = [
      { sides: 3, isStar: false, innerRatio: 0.5, innerCut: 'radial', rotation: 0, hasHalo: false, hasCoreDot: false },
      { sides: 4, isStar: false, innerRatio: 0.52, innerCut: 'diamond', rotation: 0, hasHalo: false, hasCoreDot: false },
      { sides: 5, isStar: false, innerRatio: 0.54, innerCut: 'concentric', rotation: 0, hasHalo: false, hasCoreDot: false },
      { sides: 6, isStar: false, innerRatio: 0.56, innerCut: 'concentric', rotation: 0, hasHalo: false, hasCoreDot: false },
      { sides: 8, isStar: false, innerRatio: 0.58, innerCut: 'concentric', rotation: 0, hasHalo: false, hasCoreDot: false },
      { sides: 6, isStar: true, innerRatio: 0.52, innerCut: 'radial', rotation: 0, hasHalo: false, hasCoreDot: true },
      { sides: 5, isStar: false, innerRatio: 0.5, innerCut: 'chevron', rotation: 180, hasHalo: false, hasCoreDot: false },
      { sides: 6, isStar: true, innerRatio: 0.62, innerCut: 'lattice', rotation: 30, hasHalo: true, hasCoreDot: false },
      { sides: 8, isStar: true, innerRatio: 0.45, innerCut: 'diamond', rotation: 0, hasHalo: true, hasCoreDot: true },
      { sides: 8, isStar: true, innerRatio: 0.58, innerCut: 'orbital', rotation: 22.5, hasHalo: true, hasCoreDot: true },
    ];
    return presets[tier - 1];
  }

  // Deterministic, rich variation across tiers 11..200
  const sidesPool = [3, 4, 5, 6, 7, 8, 9, 10, 12];
  const sides = sidesPool[(tier * 7 + Math.floor(tier / 9)) % sidesPool.length];
  const isStar = tier % 3 === 0 || tier % 5 === 0;
  const innerRatio = 0.42 + ((tier * 13) % 24) / 100;
  const innerCut = INNER_CUTS[(tier + Math.floor(tier / 7)) % INNER_CUTS.length];
  const rotation = ((tier * 17) % 12) * 15;
  const hasHalo = tier >= 40 && tier % 2 === 0;
  const hasCoreDot = tier % 4 === 1 || tier >= 150;

  return { sides, isStar, innerRatio, innerCut, rotation, hasHalo, hasCoreDot };
}

function buildSkinLabels(name: string, tier: number): Record<SkinId, string> {
  const finishA = tier % 2 === 0 ? 'Ювелирная огранка' : 'Природный скол';
  const finishB = tier % 3 === 0 ? 'Спектр-голограмма' : 'Радужная призма';
  const finishC = tier % 2 === 0 ? 'Чёрный обсидиан' : 'Золотая инкрустация';
  const finishD = tier % 3 === 0 ? 'Матовый фарфор' : 'Лунный алебастр';

  return {
    classic: `${name}: ${finishA}`,
    hologram: `${name}: ${finishB}`,
    obsidian: `${name}: ${finishC}`,
    alabaster: `${name}: ${finishD}`,
  };
}

export const CRYSTAL_TIERS: CrystalTierMeta[] = Array.from({ length: MAX_TIER }, (_, idx) => {
  const tier = idx + 1;
  const epochIndex = Math.floor(idx / 20);
  const posInEpoch = idx % 20;
  const epoch = EPOCHS[epochIndex];
  const name = FACET_NAMES[idx] ?? `Минерал ${tier}`;

  let color: string;
  let lightColor: string;
  let darkColor: string;

  if (tier <= 10) {
    color = FIRST_TEN_COLORS[idx].color;
    lightColor = FIRST_TEN_COLORS[idx].light;
    darkColor = FIRST_TEN_COLORS[idx].dark;
  } else {
    const t = posInEpoch / 19;
    const hueShift = ((tier * 19) % 24) - 12;
    const hue = epoch.hueStart + (epoch.hueEnd - epoch.hueStart) * t + hueShift;
    const sat = Math.min(96, epoch.sat + (posInEpoch % 4) * 3);
    const light = Math.min(78, epoch.light + ((posInEpoch % 5) - 2) * 3);

    color = hslToHex(hue, sat, light);
    lightColor = hslToHex(hue, Math.max(40, sat - 10), Math.min(92, light + 22));
    darkColor = hslToHex(hue, Math.min(95, sat + 5), Math.max(20, light - 22));
  }

  // Smooth exponential-capped point curve so scores stay crisp and readable up to tier 200
  const points =
    tier <= 12
      ? 10 * Math.pow(2, tier)
      : Math.round(40960 + Math.pow(tier - 12, 1.85) * 1200);

  return {
    tier,
    name,
    epoch: epoch.name,
    epochIndex,
    color,
    lightColor,
    darkColor,
    borderColor: `${color}7A`,
    surfaceTint: `${color}22`,
    points,
    geometry: buildGeometry(tier),
    skinLabels: buildSkinLabels(name, tier),
  };
});

export function getTierMeta(tier: number): CrystalTierMeta {
  const clamped = Math.max(1, Math.min(MAX_TIER, tier));
  return CRYSTAL_TIERS[clamped - 1];
}
