import {
  CustomizationSettings,
  DifficultyConfig,
  DifficultyId,
  EffectStyle,
  PlatformTheme,
  SkinStyle,
} from './types';

const CUSTOMIZATION_STORAGE_KEY = 'grani_merge_custom_v2';
const DIFFICULTY_STORAGE_KEY = 'grani_merge_difficulty_v2';

export const DIFFICULTIES: DifficultyConfig[] = [
  {
    id: 'relaxed',
    name: 'Спокойный',
    gridSize: 6,
    initialTiles: 8,
    spawnOnMove: false,
    spawnOnMerge: false,
    scoreMultiplier: 0.8,
    description: 'Поле 6×6 · Перенос без штрафа · Быстрый рост граней',
    tierBoost: 2,
  },
  {
    id: 'classic',
    name: 'Классика',
    gridSize: 5,
    initialTiles: 7,
    spawnOnMove: true,
    spawnOnMerge: false,
    scoreMultiplier: 1.0,
    description: 'Поле 5×5 · Перенос добавляет 1 кристалл · Баланс',
    tierBoost: 0,
  },
  {
    id: 'tactical',
    name: 'Тактика',
    gridSize: 5,
    initialTiles: 8,
    spawnOnMove: true,
    spawnOnMerge: true,
    scoreMultiplier: 1.5,
    description: 'Поле 5×5 · Новая грань после каждого хода · ×1.5 к очкам',
    tierBoost: 0,
  },
  {
    id: 'master',
    name: 'Мастер',
    gridSize: 4,
    initialTiles: 6,
    spawnOnMove: true,
    spawnOnMerge: true,
    scoreMultiplier: 2.5,
    description: 'Поле 4×4 · Тесное пространство · ×2.5 к очкам',
    tierBoost: 0,
  },
];

export const PLATFORMS: PlatformTheme[] = [
  {
    id: 'slate',
    name: 'Чёрный сланец',
    subtitle: 'Классическая матовая каменная плита',
    canvasBg: '#13161C',
    boardBg: '#1C212B',
    boardBorder: 'rgba(255, 255, 255, 0.08)',
    cellEmptyBg: '#161B23',
    cellEmptyBorder: 'rgba(255, 255, 255, 0.06)',
    cellTargetBg: '#222834',
    accentColor: '#F59E0B',
    patternType: 'none',
  },
  {
    id: 'mahogany',
    name: 'Красное дерево',
    subtitle: 'Тёплый лакированный махагон и латунь',
    canvasBg: '#19110F',
    boardBg: '#2B1B17',
    boardBorder: 'rgba(217, 160, 91, 0.28)',
    cellEmptyBg: '#211411',
    cellEmptyBorder: 'rgba(217, 160, 91, 0.16)',
    cellTargetBg: '#34221D',
    accentColor: '#F59E0B',
    patternType: 'wood',
  },
  {
    id: 'ice',
    name: 'Арктический лёд',
    subtitle: 'Кристальная гладь и морозные ячейки',
    canvasBg: '#0E1720',
    boardBg: '#152433',
    boardBorder: 'rgba(125, 211, 252, 0.26)',
    cellEmptyBg: '#101D29',
    cellEmptyBorder: 'rgba(125, 211, 252, 0.14)',
    cellTargetBg: '#1B3043',
    accentColor: '#38BDF8',
    patternType: 'frost',
  },
  {
    id: 'velvet',
    name: 'Изумрудный бархат',
    subtitle: 'Ювелирный стол с золотой окантовкой',
    canvasBg: '#0D1714',
    boardBg: '#13241E',
    boardBorder: 'rgba(52, 211, 153, 0.24)',
    cellEmptyBg: '#0F1C18',
    cellEmptyBorder: 'rgba(245, 158, 11, 0.16)',
    cellTargetBg: '#1A3129',
    accentColor: '#10B981',
    patternType: 'velvet',
  },
  {
    id: 'cosmos',
    name: 'Глубокий космос',
    subtitle: 'Обсидиановая платформа со звёздной сеткой',
    canvasBg: '#0B0D17',
    boardBg: '#121629',
    boardBorder: 'rgba(167, 139, 250, 0.28)',
    cellEmptyBg: '#0E1120',
    cellEmptyBorder: 'rgba(167, 139, 250, 0.16)',
    cellTargetBg: '#1A203B',
    accentColor: '#A78BFA',
    patternType: 'stars',
  },
];

export const EFFECTS: EffectStyle[] = [
  {
    id: 'sparks',
    name: 'Искры',
    subtitle: 'Чистый разлёт световых частиц при слиянии',
  },
  {
    id: 'shockwave',
    name: 'Ударная волна',
    subtitle: 'Расходящееся кольцо импульса и вспышка',
  },
  {
    id: 'shards',
    name: 'Осколки граней',
    subtitle: 'Вращающиеся кристаллические полигоны',
  },
  {
    id: 'stardust',
    name: 'Звёздный салют',
    subtitle: 'Плотный двойной взрыв искр и звёзд',
  },
];

export const SKINS: SkinStyle[] = [
  {
    id: 'classic',
    name: 'Огранка',
    subtitle: 'Классические ювелирные грани со светотенью',
  },
  {
    id: 'hologram',
    name: 'Голограмма',
    subtitle: 'Призматический перелив и светящийся контур',
  },
  {
    id: 'obsidian',
    name: 'Обсидиан и золото',
    subtitle: 'Тёмное ядро с золотым тиснением граней',
  },
  {
    id: 'alabaster',
    name: 'Алебастр',
    subtitle: 'Матовый светлый фарфор с цветной инкрустацией',
  },
];

export function getDifficultyConfig(id: DifficultyId): DifficultyConfig {
  return DIFFICULTIES.find((d) => d.id === id) ?? DIFFICULTIES[1];
}

export function getPlatformTheme(id: string): PlatformTheme {
  return PLATFORMS.find((p) => p.id === id) ?? PLATFORMS[0];
}

export function loadCustomization(): CustomizationSettings {
  try {
    const raw = localStorage.getItem(CUSTOMIZATION_STORAGE_KEY);
    if (!raw) {
      return { defaultSkin: 'classic', facetSkins: {}, platform: 'slate', effect: 'sparks' };
    }
    const parsed = JSON.parse(raw) as Partial<CustomizationSettings>;
    return {
      defaultSkin: parsed.defaultSkin ?? 'classic',
      facetSkins: parsed.facetSkins ?? {},
      platform: parsed.platform ?? 'slate',
      effect: parsed.effect ?? 'sparks',
    };
  } catch {
    return { defaultSkin: 'classic', facetSkins: {}, platform: 'slate', effect: 'sparks' };
  }
}

export function saveCustomization(settings: CustomizationSettings): void {
  try {
    localStorage.setItem(CUSTOMIZATION_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage failures
  }
}

export function loadSavedDifficulty(): DifficultyId {
  try {
    const raw = localStorage.getItem(DIFFICULTY_STORAGE_KEY) as DifficultyId | null;
    if (raw && DIFFICULTIES.some((d) => d.id === raw)) return raw;
  } catch {
    // Ignore
  }
  return 'classic';
}

export function saveDifficulty(id: DifficultyId): void {
  try {
    localStorage.setItem(DIFFICULTY_STORAGE_KEY, id);
  } catch {
    // Ignore
  }
}
