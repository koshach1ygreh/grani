import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { EFFECTS, PLATFORMS, SKINS } from '../game/customization';
import { CustomizationSettings, EffectId, PlatformId, SkinId } from '../game/types';
import { CrystalIcon } from './CrystalIcon';

interface CustomizeModalProps {
  customization: CustomizationSettings;
  onChangePlatform: (id: PlatformId) => void;
  onChangeEffect: (id: EffectId) => void;
  onChangeGlobalSkin: (id: SkinId) => void;
  onClose: () => void;
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  customization,
  onChangePlatform,
  onChangeEffect,
  onChangeGlobalSkin,
  onClose,
}) => {
  const [previewBurstKey, setPreviewBurstKey] = useState(0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B0D11]/85 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-title"
    >
      <div className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#181C24] shadow-2xl sm:max-h-[90vh] sm:rounded-2xl">
        {/* Mobile sheet drag handle */}
        <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-slate-600/80 sm:hidden" aria-hidden="true" />

        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/8 px-5 py-3.5 sm:px-6 sm:py-4">
          <div>
            <h2 id="customize-title" className="font-display text-lg font-bold text-white sm:text-2xl">
              Оформление и скины
            </h2>
            <p className="text-xs text-slate-400">
              Платформа стола, эффекты слияния и стиль кристаллов
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть оформление"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#252C38] text-slate-300 transition-colors hover:bg-[#2F3847] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
          {/* 1. Custom Platforms */}
          <section>
            <h3 className="mb-3 text-sm font-semibold text-white">Кастомные платформы</h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {PLATFORMS.map((p) => {
                const active = customization.platform === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onChangePlatform(p.id)}
                    className={`flex min-h-[60px] items-center gap-3 rounded-xl border p-3 text-left transition-colors active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-500/10'
                        : 'border-white/8 bg-[#1E242F] hover:border-white/20'
                    }`}
                  >
                    <div
                      className="grid h-11 w-11 shrink-0 grid-cols-2 gap-1 rounded-lg border p-1.5"
                      style={{ backgroundColor: p.boardBg, borderColor: p.boardBorder }}
                    >
                      <div className="rounded-sm" style={{ backgroundColor: p.cellEmptyBg }} />
                      <div className="rounded-sm" style={{ backgroundColor: p.accentColor }} />
                      <div className="rounded-sm" style={{ backgroundColor: p.cellTargetBg }} />
                      <div className="rounded-sm" style={{ backgroundColor: p.cellEmptyBg }} />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-white">{p.name}</div>
                      <div className="line-clamp-2 text-[11px] text-slate-400">{p.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Visual Effects */}
          <section>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">Визуальные эффекты слияния</h3>
              <button
                type="button"
                onClick={() => setPreviewBurstKey((k) => k + 1)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#252C38] px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-[#2F3847] whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Проверить</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {EFFECTS.map((ef) => {
                const active = customization.effect === ef.id;
                return (
                  <button
                    key={ef.id}
                    type="button"
                    onClick={() => {
                      onChangeEffect(ef.id);
                      setPreviewBurstKey((k) => k + 1);
                    }}
                    className={`relative flex min-h-[60px] items-center justify-between gap-3 overflow-hidden rounded-xl border p-3.5 text-left transition-colors active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-500/10'
                        : 'border-white/8 bg-[#1E242F] hover:border-white/20'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">{ef.name}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">{ef.subtitle}</div>
                    </div>

                    {active && previewBurstKey > 0 && (
                      <div key={previewBurstKey} className="relative h-8 w-8 shrink-0">
                        {(ef.id === 'shockwave' || ef.id === 'stardust') && (
                          <span className="pointer-events-none absolute left-1/2 top-1/2 h-6 w-6 rounded-full border-2 border-amber-400 animate-shockwave-ring" />
                        )}
                        {[0, 60, 120, 180, 240, 300].map((deg) => {
                          const rad = (deg * Math.PI) / 180;
                          const dx = Math.cos(rad) * 18;
                          const dy = Math.sin(rad) * 18;
                          return (
                            <span
                              key={deg}
                              className={`pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 bg-amber-300 animate-particle-burst ${
                                ef.id === 'shards' ? 'rotate-45 rounded-none' : 'rounded-full'
                              }`}
                              style={
                                {
                                  '--dx': `${dx}px`,
                                  '--dy': `${dy}px`,
                                } as React.CSSProperties
                              }
                            />
                          );
                        })}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Global Default Skin */}
          <section>
            <h3 className="mb-1 text-sm font-semibold text-white">Скин граней (общий стиль)</h3>
            <p className="mb-3 text-xs text-slate-400">
              Можно настроить отдельный скин для любой из 200 граней в Атласе.
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SKINS.map((s) => {
                const active = customization.defaultSkin === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onChangeGlobalSkin(s.id)}
                    className={`flex min-h-[60px] items-center gap-3.5 rounded-xl border p-3 text-left transition-colors active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-500/10'
                        : 'border-white/8 bg-[#1E242F] hover:border-white/20'
                    }`}
                  >
                    <div className="flex shrink-0 items-center -space-x-2">
                      <CrystalIcon tier={3} skin={s.id} className="h-9 w-9" />
                      <CrystalIcon tier={25} skin={s.id} className="h-9 w-9" />
                      <CrystalIcon tier={185} skin={s.id} className="h-9 w-9" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white">{s.name}</div>
                      <div className="text-[11px] text-slate-400">{s.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
