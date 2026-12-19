export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'VICTORY' | 'GAME_OVER';

export type SkinId = 'classic' | 'hologram' | 'obsidian' | 'alabaster';

export type PlatformId = 'slate' | 'mahogany' | 'ice' | 'velvet' | 'cosmos';

export type EffectId = 'sparks' | 'shockwave' | 'shards' | 'stardust';

export type DifficultyId = 'relaxed' | 'classic' | 'tactical' | 'master';

export type InnerCutStyle = 'radial' | 'concentric' | 'diamond' | 'lattice' | 'chevron' | 'orbital';

export interface CrystalGeometry {
  sides: number;
  isStar: boolean;
  innerRatio: number;
  innerCut: InnerCutStyle;
  rotation: number;
  hasHalo: boolean;
  hasCoreDot: boolean;
}

export interface CrystalTierMeta {
  tier: number;
  name: string;
  epoch: string;
  epochIndex: number;
  color: string;
  lightColor: string;
  darkColor: string;
  borderColor: string;
  surfaceTint: string;
  points: number;
  geometry: CrystalGeometry;
  skinLabels: Record<SkinId, string>;
}

export interface DifficultyConfig {
  id: DifficultyId;
  name: string;
  gridSize: number;
  initialTiles: number;
  spawnOnMove: boolean;
  spawnOnMerge: boolean;
  scoreMultiplier: number;
  description: string;
  tierBoost: number;
}

export interface PlatformTheme {
  id: PlatformId;
  name: string;
  subtitle: string;
  canvasBg: string;
  boardBg: string;
  boardBorder: string;
  cellEmptyBg: string;
  cellEmptyBorder: string;
  cellTargetBg: string;
  accentColor: string;
  patternType: 'none' | 'wood' | 'frost' | 'velvet' | 'stars';
}

export interface EffectStyle {
  id: EffectId;
  name: string;
  subtitle: string;
}

export interface SkinStyle {
  id: SkinId;
  name: string;
  subtitle: string;
}

export interface CustomizationSettings {
  defaultSkin: SkinId;
  facetSkins: Record<number, SkinId>;
  platform: PlatformId;
  effect: EffectId;
}

export interface TileData {
  id: string;
  tier: number;
  animState?: 'spawn' | 'merge' | 'idle';
}

export interface FloatingScore {
  id: string;
  index: number;
  text: string;
  color: string;
}

export interface BurstParticle {
  id: string;
  index: number;
  dx: number;
  dy: number;
  color: string;
  size: number;
  shape: 'circle' | 'shard' | 'star';
  rotation: number;
}

export interface ShockwaveRing {
  id: string;
  index: number;
  color: string;
}

export interface PersistedRecords {
  bestScore: number;
  bestTier: number;
  totalMerges: number;
  discoveredTiers: number[];
}

export const MAX_TIER = 200;
