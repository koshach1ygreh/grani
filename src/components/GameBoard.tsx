import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Lightbulb,
  Palette,
  Pause,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { getPlatformTheme } from '../game/customization';
import { findAllMatches, getEmptyIndices, nextTileId } from '../game/engine';
import { CRYSTAL_TIERS, getTierMeta } from '../game/tiers';
import {
  BurstParticle,
  CustomizationSettings,
  DifficultyConfig,
  FloatingScore,
  MAX_TIER,
  ShockwaveRing,
  SkinId,
  TileData,
} from '../game/types';
import { CrystalIcon } from './CrystalIcon';

interface GameBoardProps {
  board: (TileData | null)[];
  difficulty: DifficultyConfig;
  customization: CustomizationSettings;
  discoveredCount: number;
  nextTier: number;
  score: number;
  bestScore: number;
  maxTierReached: number;
  isMuted: boolean;
  isInteractive: boolean;
  onToggleMute: () => void;
  onOpenAtlas: () => void;
  onOpenCustomize: () => void;
  onPause: () => void;
  onRestart: () => void;
  onApplyBoardChange: (
    nextBoard: (TileData | null)[],
    pointsEarned: number,
    mergedTier?: number,
    didMerge?: boolean
  ) => void;
  onSpawnNextAt: (targetIndex?: number) => boolean;
}

interface DragState {
  sourceIndex: number;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  isDragging: boolean;
  hoverIndex: number | null;
  pointerType: string;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  difficulty,
  customization,
  discoveredCount,
  nextTier,
  score,
  bestScore,
  maxTierReached,
  isMuted,
  isInteractive,
  onToggleMute,
  onOpenAtlas,
  onOpenCustomize,
  onPause,
  onRestart,
  onApplyBoardChange,
  onSpawnNextAt,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredEmptyIndex, setHoveredEmptyIndex] = useState<number | null>(null);
  const [shakeIndex, setShakeIndex] = useState<number | null>(null);
  const [hintPair, setHintPair] = useState<[number, number] | null>(null);
  const [statusTip, setStatusTip] = useState<string | null>(null);
  const [combo, setCombo] = useState<number>(1);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [shockwaves, setShockwaves] = useState<ShockwaveRing[]>([]);

  const lastMergeTimeRef = useRef<number>(0);
  const comboTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const tipTimerRef = useRef<number | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const gridSize = difficulty.gridSize;
  const cellCount = gridSize * gridSize;
  const platform = useMemo(() => getPlatformTheme(customization.platform), [customization.platform]);
  const emptyCount = useMemo(() => getEmptyIndices(board).length, [board]);
  const allMatches = useMemo(() => findAllMatches(board), [board]);
  const nextMeta = getTierMeta(nextTier);

  const getSkinForTier = useCallback(
    (tier: number): SkinId => customization.facetSkins[tier] ?? customization.defaultSkin,
    [customization.defaultSkin, customization.facetSkins]
  );

  const showTip = useCallback((msg: string) => {
    setStatusTip(msg);
    if (tipTimerRef.current) window.clearTimeout(tipTimerRef.current);
    tipTimerRef.current = window.setTimeout(() => setStatusTip(null), 2200);
  }, []);

  const triggerShake = useCallback((idx: number) => {
    setShakeIndex(idx);
    soundEngine.playInvalid();
    window.setTimeout(() => setShakeIndex((prev) => (prev === idx ? null : prev)), 220);
  }, []);

  const spawnEffects = useCallback(
    (targetIndex: number, points: number, tier: number, labelOverride?: string) => {
      const meta = getTierMeta(tier);
      const fxId = `fx_${Date.now()}_${Math.random()}`;
      const text = labelOverride
        ? `${labelOverride} +${points.toLocaleString('ru-RU')}`
        : `+${points.toLocaleString('ru-RU')}`;

      setFloatingScores((prev) => [...prev, { id: fxId, index: targetIndex, text, color: meta.lightColor }]);
      window.setTimeout(() => {
        setFloatingScores((prev) => prev.filter((item) => item.id !== fxId));
      }, 720);

      const effectId = customization.effect;
      if (effectId === 'shockwave' || effectId === 'stardust') {
        setShockwaves((prev) => [...prev, { id: `${fxId}_ring`, index: targetIndex, color: meta.lightColor }]);
        window.setTimeout(() => {
          setShockwaves((prev) => prev.filter((r) => r.id !== `${fxId}_ring`));
        }, 460);
      }

      const burstCount = effectId === 'stardust' ? 16 : effectId === 'shards' ? 10 : 9;
      const shape: BurstParticle['shape'] =
        effectId === 'shards' ? 'shard' : effectId === 'stardust' ? 'star' : 'circle';

      const newParticles: BurstParticle[] = Array.from({ length: burstCount }, (_, i) => {
        const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.35;
        const dist = (effectId === 'stardust' ? 30 : 24) + Math.random() * 28;
        return {
          id: `${fxId}_p_${i}`,
          index: targetIndex,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist,
          color: i % 2 === 0 ? meta.color : meta.lightColor,
          size: (effectId === 'shards' ? 6 : 4) + Math.floor(Math.random() * 4),
          shape,
          rotation: Math.floor(Math.random() * 240) - 120,
        };
      });

      setParticles((prev) => [...prev, ...newParticles]);
      window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !p.id.startsWith(fxId)));
      }, 500);
    },
    [customization.effect]
  );

  const executeMerge = useCallback(
    (sourceIdx: number, targetIdx: number) => {
      if (sourceIdx === targetIdx) return;
      const srcTile = board[sourceIdx];
      const dstTile = board[targetIdx];
      if (!srcTile || !dstTile) return;

      if (srcTile.tier !== dstTile.tier) {
        triggerShake(targetIdx);
        return;
      }

      const now = Date.now();
      const nextCombo = now - lastMergeTimeRef.current <= 2800 ? Math.min(5, combo + 1) : 1;
      lastMergeTimeRef.current = now;
      setCombo(nextCombo);

      if (comboTimerRef.current) window.clearTimeout(comboTimerRef.current);
      comboTimerRef.current = window.setTimeout(() => setCombo(1), 2800);

      const nextBoard = [...board];
      nextBoard[sourceIdx] = null;

      if (srcTile.tier >= MAX_TIER) {
        nextBoard[targetIdx] = null;
        const points = Math.round(500000 * nextCombo * difficulty.scoreMultiplier);
        soundEngine.playVictory();
        spawnEffects(targetIdx, points, MAX_TIER, 'Сверхновая');
        setSelectedIndex(null);
        setHintPair(null);
        onApplyBoardChange(nextBoard, points, MAX_TIER, true);
      } else {
        const newTier = srcTile.tier + 1;
        const meta = getTierMeta(newTier);
        const points = Math.round(meta.points * nextCombo * difficulty.scoreMultiplier);

        nextBoard[targetIdx] = {
          id: nextTileId(),
          tier: newTier,
          animState: 'merge',
        };

        soundEngine.playMerge(newTier, nextCombo);
        spawnEffects(targetIdx, points, newTier);
        setSelectedIndex(null);
        setHintPair(null);
        onApplyBoardChange(nextBoard, points, newTier, true);
      }
    },
    [board, combo, difficulty.scoreMultiplier, onApplyBoardChange, spawnEffects, triggerShake]
  );

  const executeMoveToEmpty = useCallback(
    (sourceIdx: number, targetIdx: number) => {
      const srcTile = board[sourceIdx];
      if (!srcTile || board[targetIdx] !== null) return;

      const nextBoard = [...board];
      nextBoard[sourceIdx] = null;
      nextBoard[targetIdx] = {
        ...srcTile,
        animState: 'idle',
      };

      soundEngine.playMove();
      setSelectedIndex(null);
      setHintPair(null);
      onApplyBoardChange(nextBoard, 0, undefined, false);
    },
    [board, onApplyBoardChange]
  );

  const triggerHint = useCallback(() => {
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);

    if (allMatches.length > 0) {
      const pair = allMatches[Math.floor(Math.random() * allMatches.length)];
      setHintPair(pair);
      hintTimerRef.current = window.setTimeout(() => setHintPair(null), 1800);
    } else if (emptyCount > 0) {
      showTip('Нет пар — добавьте новый кристалл');
    }
  }, [allMatches, emptyCount, showTip]);

  const triggerAutoMerge = useCallback(() => {
    if (allMatches.length === 0) {
      if (emptyCount > 0) {
        onSpawnNextAt();
      } else {
        showTip('Нет доступных пар');
      }
      return;
    }
    let bestPair = allMatches[0];
    let bestTier = board[bestPair[0]]?.tier ?? 1;
    for (const pair of allMatches) {
      const t = board[pair[0]]?.tier ?? 1;
      if (t > bestTier) {
        bestTier = t;
        bestPair = pair;
      }
    }
    executeMerge(bestPair[0], bestPair[1]);
  }, [allMatches, board, emptyCount, executeMerge, onSpawnNextAt, showTip]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isInteractive) {
        if (e.key === 'Escape') {
          e.preventDefault();
          onPause();
        }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        if (selectedIndex !== null) {
          setSelectedIndex(null);
        } else {
          onPause();
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        setSelectedIndex(null);
        const ok = onSpawnNextAt();
        if (!ok) showTip('Нет свободных клеток');
      } else if (e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'ф') {
        e.preventDefault();
        triggerAutoMerge();
      } else if (e.key.toLowerCase() === 'h' || e.key.toLowerCase() === 'р') {
        e.preventDefault();
        triggerHint();
      } else if (e.key.toLowerCase() === 'm' || e.key.toLowerCase() === 'ь') {
        e.preventDefault();
        onToggleMute();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInteractive, onPause, onSpawnNextAt, onToggleMute, selectedIndex, showTip, triggerAutoMerge, triggerHint]);

  useEffect(() => {
    return () => {
      if (comboTimerRef.current) window.clearTimeout(comboTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (tipTimerRef.current) window.clearTimeout(tipTimerRef.current);
    };
  }, []);

  const findCellIndexAtPoint = (clientX: number, clientY: number): number | null => {
    const elements = document.elementsFromPoint(clientX, clientY);
    for (const el of elements) {
      const attr = el.getAttribute('data-cell-index');
      if (attr !== null) {
        const parsed = Number(attr);
        if (!Number.isNaN(parsed)) return parsed;
      }
    }
    return null;
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;

      const dx = e.clientX - current.startX;
      const dy = e.clientY - current.startY;
      const movedEnough = current.isDragging || Math.hypot(dx, dy) > 6;
      const hoverIndex = movedEnough ? findCellIndexAtPoint(e.clientX, e.clientY) : current.hoverIndex;

      const updated: DragState = {
        ...current,
        currentX: e.clientX,
        currentY: e.clientY,
        isDragging: movedEnough,
        hoverIndex,
      };
      dragRef.current = updated;
      setDragState(updated);
    };

    const handlePointerUp = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;

      dragRef.current = null;
      setDragState(null);

      if (current.isDragging) {
        const dropIndex = findCellIndexAtPoint(e.clientX, e.clientY);
        if (dropIndex !== null && dropIndex !== current.sourceIndex) {
          const targetTile = board[dropIndex];
          if (targetTile === null) {
            executeMoveToEmpty(current.sourceIndex, dropIndex);
          } else {
            executeMerge(current.sourceIndex, dropIndex);
          }
        }
        return;
      }

      const clickedIndex = current.sourceIndex;
      const clickedTile = board[clickedIndex];

      if (selectedIndex === null) {
        if (clickedTile) setSelectedIndex(clickedIndex);
      } else if (selectedIndex === clickedIndex) {
        setSelectedIndex(null);
      } else {
        const selectedTile = board[selectedIndex];
        if (selectedTile && clickedTile && selectedTile.tier === clickedTile.tier) {
          executeMerge(selectedIndex, clickedIndex);
        } else {
          setSelectedIndex(clickedTile ? clickedIndex : null);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [board, executeMerge, executeMoveToEmpty, selectedIndex]);

  const handleTilePointerDown = (index: number, e: React.PointerEvent) => {
    if (!isInteractive) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!board[index]) return;
    e.preventDefault();

    const initial: DragState = {
      sourceIndex: index,
      startX: e.clientX,
      startY: e.clientY,
      currentX: e.clientX,
      currentY: e.clientY,
      isDragging: false,
      hoverIndex: index,
      pointerType: e.pointerType,
    };
    dragRef.current = initial;
    setDragState(initial);
  };

  const handleEmptyCellClick = (index: number) => {
    if (!isInteractive || board[index] !== null) return;
    if (selectedIndex !== null) {
      executeMoveToEmpty(selectedIndex, index);
    } else {
      onSpawnNextAt(index);
    }
  };

  const activeSourceIndex = dragState?.isDragging ? dragState.sourceIndex : selectedIndex;
  const activeSourceTile = activeSourceIndex !== null ? board[activeSourceIndex] : null;
  const draggedTile = dragState?.isDragging ? board[dragState.sourceIndex] : null;

  const windowStart = Math.max(0, Math.min(MAX_TIER - 10, maxTierReached - 7));
  const visibleTiers = CRYSTAL_TIERS.slice(windowStart, windowStart + 10);

  const gridColsClass =
    gridSize === 6 ? 'grid-cols-6' : gridSize === 4 ? 'grid-cols-4' : 'grid-cols-5';

  const iconSizeClass =
    gridSize === 6
      ? 'h-7 w-7 sm:h-9 sm:w-9'
      : gridSize === 4
        ? 'h-11 w-11 sm:h-14 sm:w-14'
        : 'h-9 w-9 sm:h-11 sm:w-11';

  const dragVerticalOffset = dragState?.pointerType === 'touch' ? 56 : 32;

  return (
    <div
      className="relative flex h-[100dvh] w-screen flex-col justify-between overflow-hidden text-[#F1F5F9] select-none transition-colors duration-300 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      style={{ backgroundColor: platform.canvasBg }}
    >
      {/* Compact Top Perimeter HUD (44px+ touch targets) */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3.5 pt-2 pb-1 sm:px-8 sm:pt-4">
        <div className="flex items-center gap-3.5 sm:gap-7">
          <div className="flex items-center gap-2">
            <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden="true">
              <polygon
                points="16,2 29,9.5 29,22.5 16,30 3,22.5 3,9.5"
                fill={platform.boardBg}
                stroke={platform.accentColor}
                strokeWidth="2"
              />
              <polygon points="16,8 23,16 16,24 9,16" fill={platform.accentColor} />
            </svg>
            <div className="hidden sm:block">
              <span className="font-display text-lg font-bold tracking-tight text-white">ГРАНИ</span>
              <span className="ml-2 text-xs text-slate-400">{difficulty.name}</span>
            </div>
          </div>

          <div className="flex items-baseline gap-4 sm:gap-6">
            <div>
              <span className="block text-[10px] font-medium text-slate-400 sm:text-[11px]">Счёт</span>
              <span className="font-mono text-base font-semibold text-white tabular-nums sm:text-xl">
                {score.toLocaleString('ru-RU')}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-medium text-slate-400 sm:text-[11px]">Рекорд</span>
              <span
                className="font-mono text-base font-semibold tabular-nums sm:text-xl"
                style={{ color: platform.accentColor }}
              >
                {bestScore.toLocaleString('ru-RU')}
              </span>
            </div>
            {combo > 1 && (
              <div>
                <span className="block text-[10px] font-medium text-amber-300/80 sm:text-[11px]">Серия</span>
                <span className="font-mono text-base font-semibold text-amber-300 tabular-nums sm:text-xl">
                  ×{combo}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Top Controls: Minimal on mobile, full utility bar on desktop */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenAtlas}
            title="Атлас 200 граней"
            className="hidden min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#1C212B]/90 px-3 text-xs font-medium text-slate-200 transition-colors hover:border-white/20 hover:bg-[#252C38] lg:inline-flex whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-amber-400" />
            <span>Атлас</span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {discoveredCount}/{MAX_TIER}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCustomize}
            title="Платформы, скины и эффекты"
            className="hidden min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#1C212B]/90 px-3 text-xs font-medium text-slate-200 transition-colors hover:border-white/20 hover:bg-[#252C38] lg:inline-flex whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Palette className="h-4 w-4 text-amber-400" />
            <span>Оформление</span>
          </button>

          <button
            type="button"
            onClick={triggerHint}
            title="Подсказка (H)"
            aria-label="Подсказка"
            className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#1C212B]/90 text-slate-200 transition-colors hover:border-white/20 hover:bg-[#252C38] lg:inline-flex shrink-0 cursor-pointer"
          >
            <Lightbulb className="h-4 w-4 text-amber-400" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? 'Включить звук (M)' : 'Выключить звук (M)'}
            aria-label={isMuted ? 'Включить звук' : 'Выключить звук'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#1C212B]/90 text-slate-200 transition-colors hover:border-white/20 hover:bg-[#252C38] active:scale-[0.96] shrink-0 cursor-pointer"
          >
            {isMuted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-amber-400" />}
          </button>

          <button
            type="button"
            onClick={onRestart}
            title="Начать заново"
            aria-label="Начать заново"
            className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#1C212B]/90 text-slate-200 transition-colors hover:border-white/20 hover:bg-[#252C38] lg:inline-flex shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onPause}
            title="Пауза (Esc)"
            aria-label="Пауза"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#1C212B]/90 px-3 text-xs font-medium text-slate-200 transition-colors hover:border-white/20 hover:bg-[#252C38] active:scale-[0.96] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pause className="h-4 w-4" />
            <span className="hidden sm:inline">Пауза</span>
          </button>
        </div>
      </header>

      {/* Main Playfield */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-2.5 px-3 py-1 lg:flex-row lg:gap-9 lg:px-4">
        {/* Custom Platform Board */}
        <div className="relative flex flex-col items-center">
          <div className="mb-1 flex h-5 items-center justify-center">
            {statusTip ? (
              <span className="text-xs font-medium text-amber-300">{statusTip}</span>
            ) : (
              <span className="text-[11px] text-slate-400 sm:text-xs">
                {selectedIndex !== null
                  ? 'Нажмите на такую же грань для слияния'
                  : 'Соединяйте одинаковые грани в любой точке'}
              </span>
            )}
          </div>

          <div
            className={`relative grid w-[min(90vw,410px,45dvh)] ${gridColsClass} gap-1.5 rounded-2xl border p-2 shadow-2xl sm:w-[440px] sm:gap-2.5 sm:p-3.5 lg:w-[460px] touch-none transition-colors duration-300`}
            style={{
              backgroundColor: platform.boardBg,
              borderColor: platform.boardBorder,
            }}
            role="grid"
            aria-label={`Игровое поле ${gridSize} на ${gridSize}`}
          >
            {Array.from({ length: cellCount }, (_, idx) => {
              const tile = board[idx];
              const meta = tile ? getTierMeta(tile.tier) : null;
              const isDraggedSource = dragState?.isDragging && dragState.sourceIndex === idx;
              const isSelected = selectedIndex === idx;
              const isHoveredDrop = dragState?.isDragging && dragState.hoverIndex === idx;

              const isValidMergeTarget =
                activeSourceIndex !== null &&
                activeSourceTile !== null &&
                tile !== null &&
                idx !== activeSourceIndex &&
                tile.tier === activeSourceTile.tier;

              const isValidMoveTarget = activeSourceIndex !== null && tile === null;
              const isHinted = hintPair !== null && (hintPair[0] === idx || hintPair[1] === idx);
              const isShaking = shakeIndex === idx;

              const cellParticles = particles.filter((p) => p.index === idx);
              const cellScores = floatingScores.filter((s) => s.index === idx);
              const cellRings = shockwaves.filter((r) => r.index === idx);

              return (
                <div
                  key={idx}
                  data-cell-index={idx}
                  role="gridcell"
                  onClick={() => {
                    if (!tile) handleEmptyCellClick(idx);
                  }}
                  onMouseEnter={() => {
                    if (!tile) setHoveredEmptyIndex(idx);
                  }}
                  onMouseLeave={() => {
                    if (hoveredEmptyIndex === idx) setHoveredEmptyIndex(null);
                  }}
                  className={`relative aspect-square rounded-xl border transition-transform duration-150 ${
                    isShaking ? 'animate-shake-cell' : ''
                  } ${
                    tile === null
                      ? isValidMoveTarget
                        ? isHoveredDrop
                          ? 'border-dashed border-slate-200 scale-[1.03] cursor-pointer'
                          : 'border-dashed border-slate-400/50 cursor-pointer'
                        : 'cursor-pointer'
                      : isValidMergeTarget
                        ? isHoveredDrop
                          ? 'border-2 border-amber-400 bg-amber-500/22 scale-105 cursor-pointer'
                          : 'border-2 border-amber-400/80 bg-amber-500/12 cursor-pointer'
                        : isSelected
                          ? 'border-2 border-white scale-[1.04] cursor-pointer'
                          : 'cursor-grab active:cursor-grabbing'
                  }`}
                  style={
                    tile === null
                      ? {
                          backgroundColor: isValidMoveTarget ? platform.cellTargetBg : platform.cellEmptyBg,
                          borderColor: isValidMoveTarget ? undefined : platform.cellEmptyBorder,
                        }
                      : meta && !isValidMergeTarget && !isSelected
                        ? {
                            backgroundColor: meta.surfaceTint,
                            borderColor: meta.borderColor,
                          }
                        : undefined
                  }
                >
                  {tile === null && activeSourceIndex === null && hoveredEmptyIndex === idx && (
                    <div className="pointer-events-none hidden h-full w-full items-center justify-center opacity-30 sm:flex">
                      <CrystalIcon tier={nextTier} skin={getSkinForTier(nextTier)} className={iconSizeClass} />
                    </div>
                  )}

                  {tile && meta && (
                    <div
                      onPointerDown={(e) => handleTilePointerDown(idx, e)}
                      className={`relative flex h-full w-full flex-col items-center justify-center ${
                        isDraggedSource ? 'opacity-25 scale-90' : 'opacity-100'
                      } ${tile.animState === 'spawn' ? 'animate-tile-spawn' : ''} ${
                        tile.animState === 'merge' ? 'animate-tile-merge' : ''
                      } ${isHinted ? 'animate-hint-glow ring-2 ring-amber-400 rounded-xl' : ''}`}
                    >
                      <CrystalIcon tier={tile.tier} skin={getSkinForTier(tile.tier)} className={iconSizeClass} />
                      <span
                        className="absolute bottom-0.5 right-1 font-mono text-[9px] font-semibold leading-none tabular-nums sm:right-1.5 sm:text-[10px]"
                        style={{ color: meta.lightColor }}
                      >
                        {tile.tier}
                      </span>
                    </div>
                  )}

                  {cellRings.map((ring) => (
                    <span
                      key={ring.id}
                      className="pointer-events-none absolute left-1/2 top-1/2 h-10 w-10 rounded-full border-2 animate-shockwave-ring"
                      style={{ borderColor: ring.color }}
                    />
                  ))}

                  {cellParticles.map((p) => (
                    <span
                      key={p.id}
                      className={`pointer-events-none absolute left-1/2 top-1/2 animate-particle-burst ${
                        p.shape === 'shard'
                          ? 'rounded-none'
                          : p.shape === 'star'
                            ? 'rounded-sm'
                            : 'rounded-full'
                      }`}
                      style={
                        {
                          width: `${p.size}px`,
                          height: `${p.size}px`,
                          backgroundColor: p.color,
                          '--dx': `${p.dx}px`,
                          '--dy': `${p.dy}px`,
                          '--rot': `${p.rotation}deg`,
                        } as React.CSSProperties
                      }
                    />
                  ))}

                  {cellScores.map((fs) => (
                    <span
                      key={fs.id}
                      className="pointer-events-none absolute left-1/2 top-1/4 z-20 whitespace-nowrap font-mono text-xs font-bold tabular-nums animate-float-score sm:text-sm"
                      style={{ color: fs.color }}
                    >
                      {fs.text}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* Desktop Side Panel (lg+) */}
        <aside
          className="hidden lg:flex lg:w-68 lg:flex-col lg:items-stretch lg:gap-4 rounded-2xl border p-5 transition-colors duration-300"
          style={{
            backgroundColor: platform.boardBg,
            borderColor: platform.boardBorder,
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: nextMeta.surfaceTint,
                borderColor: nextMeta.borderColor,
              }}
            >
              <CrystalIcon tier={nextTier} skin={getSkinForTier(nextTier)} className="h-10 w-10" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400">Следующая грань</div>
              <div className="truncate text-sm font-semibold text-white">
                #{nextTier} {nextMeta.name}
              </div>
              <div className="mt-0.5 font-mono text-xs text-slate-400 tabular-nums">
                Свободно: {emptyCount}/{cellCount}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={emptyCount === 0}
              onClick={() => {
                setSelectedIndex(null);
                onSpawnNextAt();
              }}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#11141A] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 whitespace-nowrap shrink-0 cursor-pointer"
              style={emptyCount > 0 ? { backgroundColor: platform.accentColor } : undefined}
            >
              <Plus className="h-4 w-4" />
              <span>Добавить</span>
              <span className="font-mono text-xs opacity-70">[Пробел]</span>
            </button>

            <button
              type="button"
              disabled={allMatches.length === 0}
              onClick={triggerAutoMerge}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#252C38]/80 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-[#2F3847] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Wand2 className="h-4 w-4 text-amber-400" />
              <span>Авто-пара</span>
              <span className="font-mono text-[11px] text-slate-400">[A]</span>
            </button>
          </div>

          <div className="border-t border-white/8 pt-3 text-xs leading-relaxed text-slate-400">
            <p>
              <strong className="font-medium text-slate-200">Без ограничений:</strong> объединяйте любые две одинаковые грани на поле.
            </p>
            <p className="mt-1.5">
              <strong className="font-medium text-slate-200">Режим «{difficulty.name}»:</strong>{' '}
              {difficulty.spawnOnMove ? 'перенос добавляет кристалл.' : 'свободный перенос без штрафа.'}
            </p>
          </div>
        </aside>
      </main>

      {/* Mobile Ergonomic Thumb Dock (< lg) */}
      <section className="mx-auto w-full max-w-[460px] px-3 pb-2 lg:hidden">
        <div
          className="rounded-2xl border p-2.5 shadow-xl"
          style={{
            backgroundColor: platform.boardBg,
            borderColor: platform.boardBorder,
          }}
        >
          {/* Primary Thumb Action Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  backgroundColor: nextMeta.surfaceTint,
                  borderColor: nextMeta.borderColor,
                }}
              >
                <CrystalIcon tier={nextTier} skin={getSkinForTier(nextTier)} className="h-8 w-8" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">
                  #{nextTier} {nextMeta.name}
                </div>
                <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                  Мест: {emptyCount}/{cellCount}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={allMatches.length === 0}
                onClick={triggerAutoMerge}
                aria-label="Авто-пара"
                className="inline-flex min-h-[46px] min-w-[46px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#252C38] px-3 text-xs font-semibold text-slate-200 transition-transform active:scale-[0.96] disabled:opacity-40 cursor-pointer"
              >
                <Wand2 className="h-4 w-4 text-amber-400" />
                <span>Пара</span>
              </button>

              <button
                type="button"
                disabled={emptyCount === 0}
                onClick={() => {
                  setSelectedIndex(null);
                  onSpawnNextAt();
                }}
                className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-[#11141A] transition-transform active:scale-[0.96] disabled:bg-slate-700 disabled:text-slate-400 whitespace-nowrap cursor-pointer"
                style={emptyCount > 0 ? { backgroundColor: platform.accentColor } : undefined}
              >
                <Plus className="h-4 w-4" />
                <span>Добавить</span>
              </button>
            </div>
          </div>

          {/* Secondary 4-Tab Thumb Bar */}
          <div className="mt-2 grid grid-cols-4 gap-1.5 border-t border-white/8 pt-2">
            <button
              type="button"
              onClick={onOpenAtlas}
              className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl bg-[#161B23]/70 px-1 py-1 text-slate-200 active:scale-[0.97] cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-amber-400" />
              <span className="text-[10px] font-medium whitespace-nowrap">
                Атлас {discoveredCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCustomize}
              className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl bg-[#161B23]/70 px-1 py-1 text-slate-200 active:scale-[0.97] cursor-pointer"
            >
              <Palette className="h-4 w-4 text-amber-400" />
              <span className="text-[10px] font-medium whitespace-nowrap">Стиль</span>
            </button>

            <button
              type="button"
              onClick={triggerHint}
              className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl bg-[#161B23]/70 px-1 py-1 text-slate-200 active:scale-[0.97] cursor-pointer"
            >
              <Lightbulb className="h-4 w-4 text-amber-400" />
              <span className="text-[10px] font-medium whitespace-nowrap">Подсказка</span>
            </button>

            <button
              type="button"
              onClick={onRestart}
              className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl bg-[#161B23]/70 px-1 py-1 text-slate-200 active:scale-[0.97] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 text-slate-300" />
              <span className="text-[10px] font-medium whitespace-nowrap">Заново</span>
            </button>
          </div>
        </div>
      </section>

      {/* Desktop Bottom Evolution Window Strip */}
      <footer className="mx-auto hidden w-full max-w-6xl px-8 pb-4 pt-1 lg:block">
        <div
          className="flex items-center justify-between gap-1.5 overflow-x-auto rounded-xl border px-3 py-1.5"
          style={{
            backgroundColor: platform.boardBg,
            borderColor: platform.boardBorder,
          }}
        >
          {visibleTiers.map((tierMeta) => {
            const unlocked = tierMeta.tier <= maxTierReached;
            return (
              <div
                key={tierMeta.tier}
                title={`#${tierMeta.tier} ${tierMeta.name}`}
                className={`flex min-w-[44px] flex-1 flex-col items-center gap-0.5 rounded-lg py-1 transition-opacity ${
                  unlocked ? 'opacity-100' : 'opacity-30'
                }`}
              >
                <CrystalIcon
                  tier={tierMeta.tier}
                  skin={getSkinForTier(tierMeta.tier)}
                  className="h-6 w-6"
                />
                <span className="font-mono text-[10px] font-medium text-slate-300 tabular-nums">
                  {tierMeta.tier}
                </span>
              </div>
            );
          })}
        </div>
      </footer>

      {/* Floating Dragged Crystal (lifted above thumb on touchscreens) */}
      {dragState?.isDragging && draggedTile && (
        <div
          className="pointer-events-none fixed left-0 top-0 z-50 flex h-16 w-16 items-center justify-center rounded-xl border border-white/25 bg-[#252C38]/95 shadow-2xl"
          style={{
            transform: `translate3d(${dragState.currentX - 32}px, ${dragState.currentY - dragVerticalOffset}px, 0) scale(1.08)`,
          }}
        >
          <CrystalIcon
            tier={draggedTile.tier}
            skin={getSkinForTier(draggedTile.tier)}
            className="h-11 w-11"
          />
        </div>
      )}
    </div>
  );
};
