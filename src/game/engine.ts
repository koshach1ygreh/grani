import { getTierMeta } from './tiers';
import { DifficultyConfig, MAX_TIER, PersistedRecords, TileData } from './types';

const RECORDS_STORAGE_KEY = 'grani_merge_records_v2';

let idCounter = 1;
export function nextTileId(): string {
  idCounter += 1;
  return `tile_${Date.now()}_${idCounter}`;
}

export { getTierMeta };

// Adjacency restriction removed: any two matching tiles anywhere on the board can merge!
export function findAllMatches(board: (TileData | null)[]): [number, number][] {
  const byTier = new Map<number, number[]>();
  for (let i = 0; i < board.length; i++) {
    const tile = board[i];
    if (!tile) continue;
    const list = byTier.get(tile.tier) ?? [];
    list.push(i);
    byTier.set(tile.tier, list);
  }

  const pairs: [number, number][] = [];
  byTier.forEach((indices) => {
    if (indices.length >= 2) {
      for (let i = 0; i < indices.length - 1; i += 2) {
        pairs.push([indices[i], indices[i + 1]]);
      }
      if (indices.length % 2 === 1 && indices.length >= 3) {
        // Also ensure odd groups don't miss pairing
      }
    }
  });
  return pairs;
}

export function getEmptyIndices(board: (TileData | null)[]): number[] {
  const empty: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) empty.push(i);
  }
  return empty;
}

export function hasAnyValidAction(board: (TileData | null)[]): boolean {
  if (getEmptyIndices(board).length > 0) return true;
  return findAllMatches(board).length > 0;
}

export function pickNextTier(maxTierReached: number, tierBoost: number = 0): number {
  const baseFloor = Math.max(1, Math.floor((maxTierReached - 1) * 0.35) + tierBoost);
  const effectiveFloor = Math.min(Math.max(1, maxTierReached - 2), baseFloor);
  const roll = Math.random();

  if (maxTierReached >= 6 && roll < 0.14) {
    return Math.min(MAX_TIER - 1, Math.max(1, effectiveFloor + 2));
  }
  if (maxTierReached >= 3 && roll < 0.42) {
    return Math.min(MAX_TIER - 1, Math.max(1, effectiveFloor + 1));
  }
  return Math.max(1, effectiveFloor);
}

export function createInitialBoard(difficulty: DifficultyConfig): (TileData | null)[] {
  const cellCount = difficulty.gridSize * difficulty.gridSize;
  const board: (TileData | null)[] = Array(cellCount).fill(null);

  const indices = Array.from({ length: cellCount }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const count = Math.min(cellCount - 2, difficulty.initialTiles);
  for (let i = 0; i < count; i++) {
    let tier = 1;
    if (i < 2) tier = 1;
    else if (i < 4) tier = 2;
    else if (i === 4 && difficulty.tierBoost > 0) tier = 3;
    else tier = Math.random() < 0.35 ? 2 : 1;

    board[indices[i]] = {
      id: nextTileId(),
      tier,
      animState: 'spawn',
    };
  }

  return board;
}

export function spawnTileAtRandomEmpty(
  board: (TileData | null)[],
  tier: number
): { board: (TileData | null)[]; spawnedIndex: number | null } {
  const empty = getEmptyIndices(board);
  if (empty.length === 0) {
    return { board, spawnedIndex: null };
  }
  const chosen = empty[Math.floor(Math.random() * empty.length)];
  const nextBoard = [...board];
  nextBoard[chosen] = {
    id: nextTileId(),
    tier,
    animState: 'spawn',
  };
  return { board: nextBoard, spawnedIndex: chosen };
}

export function loadRecords(): PersistedRecords {
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!raw) {
      return { bestScore: 0, bestTier: 2, totalMerges: 0, discoveredTiers: [1, 2] };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedRecords>;
    const discovered = Array.isArray(parsed.discoveredTiers)
      ? Array.from(new Set(parsed.discoveredTiers.filter((t) => typeof t === 'number' && t >= 1 && t <= MAX_TIER)))
      : [1, 2];

    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestTier: typeof parsed.bestTier === 'number' ? parsed.bestTier : 2,
      totalMerges: typeof parsed.totalMerges === 'number' ? parsed.totalMerges : 0,
      discoveredTiers: discovered.length > 0 ? discovered : [1, 2],
    };
  } catch {
    return { bestScore: 0, bestTier: 2, totalMerges: 0, discoveredTiers: [1, 2] };
  }
}

export function saveRecords(records: PersistedRecords): void {
  try {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage errors
  }
}
