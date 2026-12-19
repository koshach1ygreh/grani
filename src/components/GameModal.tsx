import React from 'react';
import { getTierMeta } from '../game/tiers';
import { GameState, MAX_TIER, SkinId } from '../game/types';
import { CrystalIcon } from './CrystalIcon';

interface GameModalProps {
  mode: Exclude<GameState, 'TITLE_MENU' | 'PLAYING'>;
  score: number;
  bestScore: number;
  maxTier: number;
  mergesCount: number;
  discoveredCount: number;
  difficultyName: string;
  skin: SkinId;
  onResume?: () => void;
  onContinueEndless?: () => void;
  onRestart: () => void;
  onExitToMenu: () => void;
}

export const GameModal: React.FC<GameModalProps> = ({
  mode,
  score,
  bestScore,
  maxTier,
  mergesCount,
  discoveredCount,
  difficultyName,
  skin,
  onResume,
  onContinueEndless,
  onRestart,
  onExitToMenu,
}) => {
  const tierMeta = getTierMeta(maxTier);

  const title =
    mode === 'PAUSED'
      ? 'Пауза'
      : mode === 'VICTORY'
        ? 'Вершина граней: #200!'
        : 'Поле заполнено';

  const subtitle =
    mode === 'PAUSED'
      ? `Режим: ${difficultyName}. Прогресс текущего раунда сохранён.`
      : mode === 'VICTORY'
        ? 'Вы достигли вершины эволюции — Абсолютного Эфира (#200)! Можно продолжить игру на рекорд.'
        : 'Свободных клеток и совпадающих пар больше нет.';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B0D11]/85 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl border border-white/10 bg-[#1C212B] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:p-8">
        {/* Mobile sheet drag handle */}
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-600/80 sm:hidden" aria-hidden="true" />

        <div className="mb-5 flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#252C38]">
            <CrystalIcon tier={maxTier} skin={skin} className="h-10 w-10" />
          </div>
          <div>
            <h2 id="modal-title" className="font-display text-2xl font-bold text-white">
              {title}
            </h2>
            <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 rounded-xl border border-white/6 bg-[#151921] p-4">
          <div>
            <div className="text-xs text-slate-400">Счёт</div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-white tabular-nums">
              {score.toLocaleString('ru-RU')}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Рекорд</div>
            <div className="mt-0.5 font-mono text-xl font-semibold text-amber-400 tabular-nums">
              {bestScore.toLocaleString('ru-RU')}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Макс. кристалл</div>
            <div className="mt-0.5 truncate text-sm font-medium text-slate-200">
              #{maxTier} {tierMeta.name}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Коллекция · Слияний</div>
            <div className="mt-0.5 font-mono text-sm font-medium text-slate-200 tabular-nums">
              {discoveredCount}/{MAX_TIER} · {mergesCount}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {mode === 'PAUSED' && onResume && (
            <button
              type="button"
              onClick={onResume}
              className="min-h-[48px] w-full rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-[#11141A] transition-colors hover:bg-amber-400 active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              Продолжить
            </button>
          )}

          {mode === 'VICTORY' && onContinueEndless && (
            <button
              type="button"
              onClick={onContinueEndless}
              className="min-h-[48px] w-full rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-[#11141A] transition-colors hover:bg-amber-400 active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              Играть дальше
            </button>
          )}

          <button
            type="button"
            onClick={onRestart}
            className={`min-h-[48px] w-full rounded-xl px-5 py-3 text-sm font-semibold transition-colors active:scale-[0.98] whitespace-nowrap cursor-pointer ${
              mode === 'GAME_OVER'
                ? 'bg-amber-500 text-[#11141A] hover:bg-amber-400'
                : 'border border-white/10 bg-[#252C38] text-slate-100 hover:bg-[#2E3746]'
            }`}
          >
            {mode === 'GAME_OVER' ? 'Играть снова' : 'Начать заново'}
          </button>

          <button
            type="button"
            onClick={onExitToMenu}
            className="min-h-[44px] w-full rounded-xl px-5 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-200 whitespace-nowrap cursor-pointer"
          >
            В главное меню
          </button>
        </div>
      </div>
    </div>
  );
};
