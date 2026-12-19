import React, { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { SKINS } from '../game/customization';
import { CRYSTAL_TIERS, getTierMeta } from '../game/tiers';
import { CustomizationSettings, SkinId } from '../game/types';
import { CrystalIcon } from './CrystalIcon';

interface AtlasModalProps {
  discoveredTiers: number[];
  customization: CustomizationSettings;
  onSetFacetSkin: (tier: number, skin: SkinId) => void;
  onSetGlobalSkin: (skin: SkinId) => void;
  onClose: () => void;
}

const RANGES = [
  { id: 'all', label: 'Все 200' },
  { id: 'discovered', label: 'Открытые' },
  { id: '0', label: '1–20' },
  { id: '1', label: '21–40' },
  { id: '2', label: '41–60' },
  { id: '3', label: '61–80' },
  { id: '4', label: '81–100' },
  { id: '5', label: '101–120' },
  { id: '6', label: '121–140' },
  { id: '7', label: '141–160' },
  { id: '8', label: '161–180' },
  { id: '9', label: '181–200' },
];

const MOBILE_SKIN_SHORT_NAMES: Record<SkinId, string> = {
  classic: 'Огранка',
  hologram: 'Призма',
  obsidian: 'Обсидиан',
  alabaster: 'Алебастр',
};

export const AtlasModal: React.FC<AtlasModalProps> = ({
  discoveredTiers,
  customization,
  onSetFacetSkin,
  onSetGlobalSkin,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [rangeFilter, setRangeFilter] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<number>(1);

  const discoveredSet = useMemo(() => new Set(discoveredTiers), [discoveredTiers]);

  const filteredTiers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CRYSTAL_TIERS.filter((item) => {
      if (rangeFilter === 'discovered' && !discoveredSet.has(item.tier)) return false;
      if (rangeFilter !== 'all' && rangeFilter !== 'discovered') {
        if (item.epochIndex !== Number(rangeFilter)) return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.epoch.toLowerCase().includes(q) ||
        String(item.tier) === q
      );
    });
  }, [discoveredSet, rangeFilter, search]);

  const activeMeta = getTierMeta(selectedTier);
  const activeSkin: SkinId = customization.facetSkins[selectedTier] ?? customization.defaultSkin;
  const isDiscovered = discoveredSet.has(selectedTier);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B0D11]/85 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="atlas-title"
    >
      <div className="flex h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#181C24] shadow-2xl sm:h-[90vh] sm:rounded-2xl">
        {/* Mobile sheet drag handle */}
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-slate-600/80 sm:hidden" aria-hidden="true" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/8 px-4 py-2.5 sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 id="atlas-title" className="font-display text-lg font-bold text-white sm:text-2xl">
              Атлас граней
            </h2>
            <span className="text-xs text-slate-400 sm:text-sm">
              Открыто:{' '}
              <strong className="font-mono font-semibold text-amber-400 tabular-nums">
                {discoveredSet.size} / 200
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть атлас"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#252C38] text-slate-300 transition-colors hover:bg-[#2F3847] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col gap-2 border-b border-white/8 bg-[#141820] px-4 py-2 sm:px-6 sm:py-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по названию или номеру..."
                className="min-h-[40px] w-full rounded-xl border border-white/10 bg-[#1C212B] py-1.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none sm:min-h-[44px]"
              />
            </div>
            <div className="hidden text-xs text-slate-400 sm:block">
              Показано: <span className="font-mono text-slate-200 tabular-nums">{filteredTiers.length}</span> · Выберите грань для настройки скина
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRangeFilter(r.id)}
                className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:min-h-[38px] sm:px-3 ${
                  rangeFilter === r.id
                    ? 'bg-amber-500 text-[#11141A]'
                    : 'bg-[#1C212B] text-slate-300 hover:bg-[#252C38]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body: Spacious Scrollable Grid + Compact Docked Mobile Inspector */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Facet Grid (guaranteed generous space) */}
          <div className="min-h-[170px] flex-1 overflow-y-auto p-3 sm:p-5">
            {filteredTiers.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Ничего не найдено по вашему запросу.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 sm:gap-2.5">
                {filteredTiers.map((meta) => {
                  const skin = customization.facetSkins[meta.tier] ?? customization.defaultSkin;
                  const unlocked = discoveredSet.has(meta.tier);
                  const isSelected = selectedTier === meta.tier;

                  return (
                    <button
                      key={meta.tier}
                      type="button"
                      onClick={() => setSelectedTier(meta.tier)}
                      className={`group relative flex flex-col items-center rounded-xl border p-2 text-center transition-transform duration-150 active:scale-[0.97] sm:p-2.5 cursor-pointer ${
                        isSelected
                          ? 'border-amber-400 bg-[#262E3D]'
                          : 'border-white/8 bg-[#1E242F] hover:border-white/20'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between text-[11px]">
                        <span className="font-mono font-semibold text-slate-400 tabular-nums">
                          #{meta.tier}
                        </span>
                        {unlocked && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                      </div>
                      <CrystalIcon
                        tier={meta.tier}
                        skin={skin}
                        className={`my-1 h-9 w-9 sm:my-1.5 sm:h-11 sm:w-11 ${unlocked ? 'opacity-100' : 'opacity-65'}`}
                      />
                      <span className="w-full truncate text-[11px] font-medium text-slate-200 sm:text-xs">
                        {meta.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Inspector: Compact 2-Row Thumb Bar on Mobile, Full Side Panel on Desktop */}
          <aside className="w-full shrink-0 border-t border-white/10 bg-[#141820] px-3.5 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:w-80 lg:overflow-y-auto lg:border-l lg:border-t-0 lg:p-5">
            {/* Compact Header Row */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5 lg:gap-4">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border lg:h-20 lg:w-20 lg:rounded-2xl"
                  style={{
                    backgroundColor: activeMeta.surfaceTint,
                    borderColor: activeMeta.borderColor,
                  }}
                >
                  <CrystalIcon tier={activeMeta.tier} skin={activeSkin} className="h-8 w-8 lg:h-14 lg:w-14" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[11px] text-slate-400 lg:text-xs">
                    #{activeMeta.tier} · {isDiscovered ? 'Открыта' : 'Не открыта'}
                  </div>
                  <h3 className="truncate font-display text-sm font-bold text-white lg:text-lg">
                    {activeMeta.name}
                  </h3>
                  <div className="hidden truncate text-xs text-slate-400 lg:block">
                    {activeMeta.epoch} ·{' '}
                    <span className="font-mono text-slate-200 tabular-nums">
                      {activeMeta.points.toLocaleString('ru-RU')} очк.
                    </span>
                  </div>
                </div>
              </div>

              {/* Mobile quick "apply to all" button inline */}
              <button
                type="button"
                onClick={() => onSetGlobalSkin(activeSkin)}
                className="min-h-[38px] shrink-0 rounded-lg border border-white/10 bg-[#1C212B] px-2.5 text-[11px] font-semibold text-amber-300 transition-colors hover:bg-[#252C38] lg:hidden whitespace-nowrap cursor-pointer"
              >
                Ко всем
              </button>
            </div>

            {/* Skin Buttons */}
            <div className="mt-2.5 lg:mt-5 lg:border-t lg:border-white/8 lg:pt-4">
              <div className="mb-2 hidden text-xs font-semibold text-slate-300 lg:block">
                Скины для грани #{activeMeta.tier}
              </div>

              <div className="grid grid-cols-4 gap-1.5 lg:grid-cols-1 lg:gap-2">
                {SKINS.map((s) => {
                  const selected = activeSkin === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSetFacetSkin(activeMeta.tier, s.id)}
                      className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1.5 text-center transition-colors active:scale-[0.97] lg:flex-row lg:justify-start lg:gap-3 lg:p-2.5 lg:text-left cursor-pointer ${
                        selected
                          ? 'border-amber-400 bg-amber-500/14'
                          : 'border-white/8 bg-[#1C212B] hover:border-white/20'
                      }`}
                    >
                      <CrystalIcon tier={activeMeta.tier} skin={s.id} className="h-6 w-6 shrink-0 lg:h-9 lg:w-9" />
                      <div className="min-w-0 w-full flex-1">
                        <div className="truncate text-[10px] font-semibold text-white lg:text-xs">
                          <span className="lg:hidden">{MOBILE_SKIN_SHORT_NAMES[s.id]}</span>
                          <span className="hidden lg:inline">{activeMeta.skinLabels[s.id]}</span>
                        </div>
                        <div className="hidden truncate text-[11px] text-slate-400 lg:block">{s.subtitle}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onSetGlobalSkin(activeSkin)}
                className="mt-4 hidden min-h-[44px] w-full rounded-xl border border-white/10 bg-[#1C212B] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-[#252C38] lg:block whitespace-nowrap cursor-pointer"
              >
                Применить «{SKINS.find((s) => s.id === activeSkin)?.name}» ко всем
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
