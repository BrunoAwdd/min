import React, { useMemo, useState } from 'react';
import {
  InventoryMode,
  Language,
  MaterialCategory,
  ScreenId,
  UserProfile,
  VoxelProject,
} from '../types/app';
import { UI_COPY } from '../data/i18n';
import { getBlockDef } from '../data/voxelBlueprints';
import { MaterialIcon } from './MaterialIcon';
import { StudioSidebar } from './StudioSidebar';
import { MobileBottomNav } from './MobileBottomNav';

interface MaterialsViewProps {
  projects: VoxelProject[];
  activeProject: VoxelProject;
  onSelectProject: (id: string) => void;
  inventoryMode: InventoryMode;
  onChangeInventoryMode: (mode: InventoryMode) => void;
  onUpdateCollectedCount: (projectId: string, blockId: string, nextCount: number) => void;
  onNavigate: (screen: ScreenId) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  user: UserProfile;
}

const CATEGORIES: Array<'all' | MaterialCategory> = [
  'all',
  'Madeira',
  'Concreto',
  'Vidro',
  'Pedra',
  'Iluminação',
  'Decoração',
];

function formatStacks(count: number, language: Language): string {
  const full = Math.floor(count / 64);
  const rem = count % 64;
  if (full === 0) return `${rem} ${language === 'pt' ? 'unid.' : 'pcs'}`;
  if (rem === 0) return `${full} ${full === 1 ? 'stack' : 'stacks'}`;
  return `${full} ${full === 1 ? 'stack' : 'stacks'} + ${rem}`;
}

export const MaterialsView: React.FC<MaterialsViewProps> = ({
  projects,
  activeProject,
  onSelectProject,
  inventoryMode,
  onChangeInventoryMode,
  onUpdateCollectedCount,
  onNavigate,
  language,
  onChangeLanguage,
  user,
}) => {
  const t = UI_COPY[language].materials;
  const tCommon = UI_COPY[language];

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | MaterialCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const enrichedMaterials = useMemo(() => {
    return activeProject.materials.map((m) => ({
      ...m,
      def: getBlockDef(m.blockId),
    }));
  }, [activeProject.materials]);

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedMaterials.filter((item) => {
      const matchesCat = selectedCategory === 'all' || item.def.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.def.namePt.toLowerCase().includes(q) ||
        item.def.nameEn.toLowerCase().includes(q) ||
        item.blockId.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [enrichedMaterials, search, selectedCategory]);

  const totalBlocks = useMemo(
    () => activeProject.materials.reduce((sum, m) => sum + m.totalCount, 0),
    [activeProject.materials]
  );

  const totalCollected = useMemo(
    () =>
      activeProject.materials.reduce(
        (sum, m) => sum + Math.min(m.totalCount, m.collectedCount),
        0
      ),
    [activeProject.materials]
  );

  const survivalPct = totalBlocks > 0 ? Math.round((totalCollected / totalBlocks) * 100) : 0;
  const totalStacks = Math.ceil(totalBlocks / 64);

  const handleCopyId = (blockId: string) => {
    navigator.clipboard?.writeText(blockId).catch(() => {});
    setCopiedId(blockId);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === blockId ? null : cur));
    }, 1800);
  };

  return (
    <div className="min-h-screen w-full flex bg-surface text-on-surface">
      <StudioSidebar
        activeScreen="materials"
        onNavigate={onNavigate}
        language={language}
        onChangeLanguage={onChangeLanguage}
        user={user}
        activeProject={activeProject}
      />

      <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-10">
        {/* Mobile Top Header */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 bg-surface/95 border-b border-outline-variant/25">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary-fixed text-primary flex items-center justify-center shrink-0">
              <MaterialIcon name="inventory_2" filled size={18} />
            </div>
            <h1 className="font-display font-bold text-base text-on-surface truncate">
              {t.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="text-xs font-bold text-primary bg-primary-fixed/70 px-3 py-1.5 rounded-full cursor-pointer shrink-0"
          >
            {tCommon.nav.workspace}
          </button>
        </header>

        <main className="max-w-6xl w-full mx-auto px-4 md:px-8 pt-5 md:pt-8 space-y-6">
          {/* Header + Mode Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed/70 text-primary text-xs font-bold">
                <MaterialIcon name="category" size={14} />
                <span>{t.supplyBadge}</span>
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-extrabold text-on-surface tracking-tight">
                {t.title}
              </h2>
              <p className="text-sm text-on-surface-variant">
                {t.subtitlePrefix}{' '}
                <select
                  aria-label={language === 'pt' ? 'Projeto' : 'Project'}
                  value={activeProject.id}
                  onChange={(e) => onSelectProject(e.target.value)}
                  className="font-bold text-primary bg-primary-fixed/40 px-2.5 py-0.5 rounded-full cursor-pointer focus:outline-none"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </p>
            </div>

            {/* Segmented Mode Switcher: Creative (Lavender) vs Survival (Soft Mint) */}
            <div className="inline-flex p-1.5 rounded-full bg-surface-container-low border border-outline-variant/30 self-start">
              <button
                type="button"
                onClick={() => onChangeInventoryMode('creative')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  inventoryMode === 'creative'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <MaterialIcon name="palette" filled={inventoryMode === 'creative'} size={18} />
                <span>{t.creativeMode}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeInventoryMode('survival')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs md:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  inventoryMode === 'survival'
                    ? 'bg-mint-soft text-on-mint-soft border border-emerald-300/70 shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <MaterialIcon name="backpack" filled={inventoryMode === 'survival'} size={18} />
                <span>{t.survivalMode}</span>
              </button>
            </div>
          </div>

          {/* Summary Bento Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-surface-container-lowest rounded-[1.5rem] p-5 border border-outline-variant/25 ambient-shadow flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary-fixed text-primary flex items-center justify-center shrink-0">
                <MaterialIcon name="deployed_code" filled size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  {t.totalBlocks}
                </p>
                <p className="font-display text-2xl font-extrabold text-on-surface tabular-nums">
                  {totalBlocks.toLocaleString(language === 'pt' ? 'pt-BR' : 'en-US')}
                </p>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-[1.5rem] p-5 border border-outline-variant/25 ambient-shadow flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
                <MaterialIcon name="view_module" filled size={24} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  {t.stacksRef}
                </p>
                <p className="font-display text-2xl font-extrabold text-on-surface tabular-nums">
                  {totalStacks} stacks
                </p>
              </div>
            </div>

            <div
              className={`rounded-[1.5rem] p-5 border ambient-shadow sm:col-span-2 lg:col-span-1 flex flex-col justify-center ${
                inventoryMode === 'creative'
                  ? 'bg-primary-fixed/45 border-primary/25'
                  : 'bg-mint-soft/80 border-emerald-300/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    inventoryMode === 'creative'
                      ? 'bg-primary text-on-primary'
                      : 'bg-emerald-700 text-white'
                  }`}
                >
                  {inventoryMode === 'creative' ? t.creativeBadge : t.survivalBadge}
                </span>
                {inventoryMode === 'survival' && (
                  <span className="text-xs font-extrabold text-on-mint-soft tabular-nums">
                    {survivalPct}% {t.collectedLabel}
                  </span>
                )}
              </div>
              <p className="font-display font-bold text-base text-on-surface mt-1">
                {inventoryMode === 'creative' ? t.creativeTitle : t.survivalTitle}
              </p>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {inventoryMode === 'creative' ? t.creativeDesc : t.survivalDesc}
              </p>
            </div>
          </div>

          {/* Survival Mode Overall Collection Progress Card */}
          {inventoryMode === 'survival' && (
            <div className="bg-mint-soft/65 rounded-[1.5rem] p-4 md:p-5 border border-emerald-300/60 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-display font-bold text-on-mint-soft flex items-center gap-2">
                  <MaterialIcon name="task_alt" size={18} />
                  {t.collectionProgress}
                </span>
                <span className="font-bold text-on-mint-soft tabular-nums">
                  {totalCollected} / {totalBlocks} {tCommon.projects.blocks} ({survivalPct}%)
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-white/80 overflow-hidden border border-emerald-200">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                  style={{ width: `${survivalPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Search & Category Filter Bar */}
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1">
              <MaterialIcon
                name="search"
                size={20}
                className="text-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                const label = cat === 'all' ? t.allCategories : cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/30 hover:bg-surface-container-low'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block bg-surface-container-lowest rounded-[1.75rem] border border-outline-variant/25 ambient-shadow overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low/80 border-b border-outline-variant/25 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  <th className="py-3.5 px-5">{t.colBlock}</th>
                  <th className="py-3.5 px-4">{t.colId}</th>
                  <th className="py-3.5 px-4">{t.colCategory}</th>
                  <th className="py-3.5 px-4 text-right">{t.colExactQty}</th>
                  <th className="py-3.5 px-4">{t.colStacks}</th>
                  {inventoryMode === 'survival' && (
                    <th className="py-3.5 px-5 text-right">{t.colCollected}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20 text-sm">
                {filteredMaterials.map((item) => {
                  const collected = Math.min(item.totalCount, item.collectedCount);
                  const remaining = Math.max(0, item.totalCount - collected);
                  const isDone = remaining === 0;
                  return (
                    <tr
                      key={item.blockId}
                      className={`transition-colors ${
                        inventoryMode === 'survival' && isDone
                          ? 'bg-mint-soft/35'
                          : 'hover:bg-surface-container-low/50'
                      }`}
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-xl shrink-0 border border-black/15 voxel-cube"
                            style={{ backgroundColor: item.def.colorHex }}
                          />
                          <span className="font-bold text-on-surface">
                            {language === 'pt' ? item.def.namePt : item.def.nameEn}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleCopyId(item.blockId)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low hover:bg-primary-fixed/60 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                          title="Copiar ID"
                        >
                          <span>{item.blockId}</span>
                          <MaterialIcon name="content_copy" size={13} />
                        </button>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-secondary-fixed/60 text-on-secondary-fixed text-xs font-semibold">
                          {item.def.category}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-bold tabular-nums text-on-surface">
                        {item.totalCount}
                      </td>

                      <td className="py-3.5 px-4 text-xs font-semibold text-on-surface-variant tabular-nums">
                        {formatStacks(item.totalCount, language)}
                      </td>

                      {inventoryMode === 'survival' && (
                        <td className="py-3.5 px-5">
                          <div className="flex items-center justify-end gap-2">
                            <span
                              className={`text-xs font-bold tabular-nums mr-1 ${
                                isDone ? 'text-emerald-700' : 'text-on-surface-variant'
                              }`}
                            >
                              {isDone ? t.allCollected : `${t.remainingLabel} ${remaining}`}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                onUpdateCollectedCount(
                                  activeProject.id,
                                  item.blockId,
                                  Math.max(0, collected - 1)
                                )
                              }
                              className="w-7 h-7 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface cursor-pointer"
                              aria-label="Diminuir"
                            >
                              <MaterialIcon name="remove" size={16} />
                            </button>

                            <span className="min-w-[34px] text-center font-mono font-bold text-xs tabular-nums">
                              {collected}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                onUpdateCollectedCount(
                                  activeProject.id,
                                  item.blockId,
                                  Math.min(item.totalCount, collected + 1)
                                )
                              }
                              className="w-7 h-7 rounded-full bg-mint-soft hover:bg-emerald-200 flex items-center justify-center text-on-mint-soft cursor-pointer"
                              aria-label="Aumentar"
                            >
                              <MaterialIcon name="add" size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onUpdateCollectedCount(
                                  activeProject.id,
                                  item.blockId,
                                  isDone ? 0 : item.totalCount
                                )
                              }
                              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                                isDone
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-surface-container-low text-on-surface-variant hover:text-emerald-700'
                              }`}
                              aria-label="Marcar tudo coletado"
                            >
                              <MaterialIcon name="check" size={17} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card List */}
          <div className="md:hidden space-y-3">
            {filteredMaterials.map((item) => {
              const collected = Math.min(item.totalCount, item.collectedCount);
              const remaining = Math.max(0, item.totalCount - collected);
              const isDone = remaining === 0;

              return (
                <div
                  key={item.blockId}
                  className={`rounded-[1.5rem] p-4 border ambient-shadow transition-colors ${
                    inventoryMode === 'survival' && isDone
                      ? 'bg-mint-soft/55 border-emerald-300/60'
                      : 'bg-surface-container-lowest border-outline-variant/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-xl shrink-0 border border-black/15 voxel-cube"
                        style={{ backgroundColor: item.def.colorHex }}
                      />
                      <div className="min-w-0">
                        <p className="font-display font-bold text-sm text-on-surface truncate">
                          {language === 'pt' ? item.def.namePt : item.def.nameEn}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopyId(item.blockId)}
                          className="inline-flex items-center gap-1 text-[11px] font-mono text-on-surface-variant hover:text-primary mt-0.5 cursor-pointer"
                        >
                          <span className="truncate">{item.blockId}</span>
                          <MaterialIcon name="content_copy" size={12} />
                        </button>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-display font-extrabold text-base text-primary tabular-nums">
                        ×{item.totalCount}
                      </p>
                      <p className="text-[11px] font-semibold text-on-surface-variant tabular-nums">
                        {formatStacks(item.totalCount, language)}
                      </p>
                    </div>
                  </div>

                  {inventoryMode === 'survival' && (
                    <div className="mt-3 pt-3 border-t border-outline-variant/25 flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          isDone ? 'text-emerald-700' : 'text-on-surface-variant'
                        }`}
                      >
                        {isDone ? t.allCollected : `${t.remainingLabel}: ${remaining}`}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCollectedCount(
                              activeProject.id,
                              item.blockId,
                              Math.max(0, collected - 1)
                            )
                          }
                          className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface cursor-pointer"
                        >
                          <MaterialIcon name="remove" size={16} />
                        </button>
                        <span className="min-w-[30px] text-center text-xs font-mono font-bold tabular-nums">
                          {collected}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCollectedCount(
                              activeProject.id,
                              item.blockId,
                              Math.min(item.totalCount, collected + 1)
                            )
                          }
                          className="w-8 h-8 rounded-full bg-mint-soft text-on-mint-soft flex items-center justify-center cursor-pointer"
                        >
                          <MaterialIcon name="add" size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCollectedCount(
                              activeProject.id,
                              item.blockId,
                              isDone ? 0 : item.totalCount
                            )
                          }
                          className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                            isDone
                              ? 'bg-emerald-600 text-white'
                              : 'bg-surface-container-low text-on-surface-variant'
                          }`}
                        >
                          <MaterialIcon name="check" size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </main>
      </div>

      {/* Subtle Copy Feedback Toast */}
      {copiedId && (
        <div className="fixed bottom-24 md:bottom-6 right-6 z-50 px-4 py-2.5 rounded-full bg-plum-deep text-white text-xs font-bold ambient-shadow-lg flex items-center gap-2">
          <MaterialIcon name="check_circle" filled size={16} />
          <span>
            {t.copiedPrefix} <span className="font-mono">{copiedId}</span>
          </span>
        </div>
      )}

      <MobileBottomNav activeScreen="materials" onNavigate={onNavigate} language={language} />
    </div>
  );
};
