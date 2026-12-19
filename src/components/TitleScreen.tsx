import React, { useEffect, useState } from 'react';
import { BookOpen, Palette, Play, Volume2, VolumeX } from 'lucide-react';
import { DIFFICULTIES, getDifficultyConfig } from '../game/customization';
import { getTierMeta } from '../game/tiers';
import { DifficultyId, MAX_TIER } from '../game/types';

interface TitleScreenProps {
  bestScore: number;
  bestTier: number;
  discoveredCount: number;
  difficulty: DifficultyId;
  isMuted: boolean;
  hasModalOpen: boolean;
  onSelectDifficulty: (id: DifficultyId) => void;
  onOpenAtlas: () => void;
  onOpenCustomize: () => void;
  onToggleMute: () => void;
  onStart: () => void;
}

const BACKDROP_URL = '/src/assets/images/crystal_atelier_backdrop_1797705154465.jpg';

export const TitleScreen: React.FC<TitleScreenProps> = ({
  bestScore,
  bestTier,
  discoveredCount,
  difficulty,
  isMuted,
  hasModalOpen,
  onSelectDifficulty,
  onOpenAtlas,
  onOpenCustomize,
  onToggleMute,
  onStart,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (hasModalOpen) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasModalOpen, onStart]);

  const bestMeta = getTierMeta(bestTier);
  const activeDiff = getDifficultyConfig(difficulty);

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col justify-between overflow-hidden bg-[#13161C] text-[#F1F5F9] select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      {/* Atmospheric key-art backdrop with fallback */}
      {!imgError ? (
        <img
          src={BACKDROP_URL}
          alt="Огранённые кристаллы на тёмном каменном столе"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#1A1F29] via-[#13161C] to-[#0E1116]"
          aria-hidden="true"
        />
      )}

      {/* Measured contrast scrim */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#0E1116]/75 via-[#0E1116]/80 to-[#0E1116]/96 sm:bg-gradient-to-r sm:from-[#0E1116]/96 sm:via-[#0E1116]/82 sm:to-[#0E1116]/25"
        aria-hidden="true"
      />

      {/* Top utility bar (>= 44px touch targets) */}
      <header className="relative z-10 flex items-center justify-end gap-2 px-4 pt-3 sm:px-10 sm:pt-6">
        <button
          type="button"
          onClick={onOpenAtlas}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-[#1C212B]/85 px-3.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/20 hover:bg-[#252C38] active:scale-[0.98] sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="h-4 w-4 text-amber-400" />
          <span>Атлас (200)</span>
        </button>

        <button
          type="button"
          onClick={onOpenCustomize}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 bg-[#1C212B]/85 px-3.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/20 hover:bg-[#252C38] active:scale-[0.98] sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Palette className="h-4 w-4 text-amber-400" />
          <span>Оформление</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Включить звук' : 'Выключить звук'}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#1C212B]/85 text-slate-200 transition-colors hover:border-white/20 hover:bg-[#252C38] active:scale-[0.98] shrink-0 cursor-pointer"
        >
          {isMuted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-amber-400" />}
        </button>
      </header>

      {/* Main Title Lockup */}
      <main className="relative z-10 flex min-h-0 flex-1 flex-col justify-end overflow-y-auto pb-4 px-5 pt-2 sm:justify-center sm:px-14 sm:pb-0 lg:px-24">
        <div className="w-full max-w-xl">
          <div className="mb-3 flex items-center gap-3.5 sm:mb-4 sm:gap-4">
            <svg viewBox="0 0 56 56" className="h-11 w-11 shrink-0 sm:h-14 sm:w-14" aria-hidden="true">
              <polygon
                points="28,4 50,17 50,39 28,52 6,39 6,17"
                fill="#1C212B"
                stroke="#F59E0B"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <polygon points="28,4 50,17 28,28 6,17" fill="#F59E0B" opacity="0.28" />
              <polygon points="28,15 39,28 28,41 17,28" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1.5" />
            </svg>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
              ГРАНИ
            </h1>
          </div>

          <p className="mb-4 max-w-md text-sm leading-relaxed text-slate-300 sm:mb-5 sm:text-base" style={{ textWrap: 'balance' }}>
            Объединяйте любые одинаковые кристаллы на поле, настраивайте скины и соберите всю коллекцию из 200 граней.
          </p>

          {/* Unboxed metadata */}
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-400 sm:mb-6 sm:gap-2.5 sm:text-sm">
            {bestScore > 0 && (
              <>
                <span>
                  Рекорд:{' '}
                  <strong className="font-mono font-semibold text-slate-100 tabular-nums">
                    {bestScore.toLocaleString('ru-RU')}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>
              Макс.:{' '}
              <strong className="font-medium text-amber-300">
                #{bestTier} {bestMeta.name}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Открыто:{' '}
              <strong className="font-mono font-semibold text-slate-100 tabular-nums">
                {discoveredCount}/{MAX_TIER}
              </strong>
            </span>
          </div>

          {/* Difficulty Selector (48px+ thumb targets) */}
          <div className="mb-5 max-w-lg sm:mb-6">
            <div className="mb-2 text-xs font-medium text-slate-400">Уровень сложности</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {DIFFICULTIES.map((diff) => {
                const active = diff.id === difficulty;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => onSelectDifficulty(diff.id)}
                    className={`min-h-[52px] rounded-xl border px-3 py-2 text-left transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98] ${
                      active
                        ? 'border-amber-400 bg-amber-500/18 text-white'
                        : 'border-white/10 bg-[#1C212B]/85 text-slate-300 hover:border-white/20 hover:bg-[#252C38]'
                    }`}
                  >
                    <div className="text-xs font-semibold">{diff.name}</div>
                    <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {diff.gridSize}×{diff.gridSize} · ×{diff.scoreMultiplier}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-400">{activeDiff.description}</p>
          </div>

          {/* Primary CTA (Full-width in natural thumb zone on mobile) */}
          <div>
            <button
              type="button"
              onClick={onStart}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 rounded-2xl bg-amber-500 px-7 py-3.5 text-base font-semibold text-[#11141A] shadow-lg transition-transform duration-150 hover:bg-amber-400 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:w-auto sm:rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>Начать игру</span>
            </button>
          </div>
        </div>
      </main>

      {/* Single flat control-hint line */}
      <footer className="relative z-10 px-5 pb-3 sm:px-14 sm:pb-5 lg:px-24">
        <p className="hidden text-sm text-slate-400 sm:block">
          Слияние любых одинаковых граней · Пробел — новый кристалл · A — авто-пара · H — подсказка · Esc — пауза
        </p>
        <p className="text-center text-xs text-slate-400 sm:hidden">
          Перетаскивайте грани пальцем или нажимайте по очереди
        </p>
      </footer>
    </div>
  );
};
