import React, { useMemo, useState } from 'react';
import {
  AppPreferences,
  BuildMode,
  BuildPartId,
  CameraPreset,
  Language,
  PartStage,
  ScreenId,
  VoxelProject,
} from '../types/app';
import { UI_COPY } from '../data/i18n';
import { getBlockDef } from '../data/voxelBlueprints';
import {
  buildPartGroups,
  computeFocusedBlockStats,
  computePhaseStackHeight,
  computeSpaceMetrics,
  extractBeginnerCallouts,
} from '../utils/voxelParts';
import { MaterialIcon } from './MaterialIcon';
import { InspectedVoxel, VoxelViewport3D } from './VoxelViewport3D';
import { ProjectProgressScrubber } from './ProjectProgressScrubber';

interface FocusModeViewProps {
  activeProject: VoxelProject;
  onUpdateProjectProgress: (projectId: string, stepIndex: number, layer: number) => void;
  buildMode: BuildMode;
  onChangeBuildMode: (mode: BuildMode) => void;
  activePart: BuildPartId;
  onChangeActivePart: (partId: BuildPartId) => void;
  activePartStage: PartStage;
  onChangeActivePartStage: (stage: PartStage) => void;
  isolatePart: boolean;
  onChangeIsolatePart: (val: boolean) => void;
  onToggleHoloGuides: () => void;
  onNavigate: (screen: ScreenId) => void;
  language: Language;
  preferences: AppPreferences;
}

export const FocusModeView: React.FC<FocusModeViewProps> = ({
  activeProject,
  onUpdateProjectProgress,
  buildMode,
  onChangeBuildMode,
  activePart,
  onChangeActivePart,
  activePartStage,
  onChangeActivePartStage,
  isolatePart,
  onChangeIsolatePart,
  onToggleHoloGuides,
  onNavigate,
  language,
  preferences,
}) => {
  const t = UI_COPY[language].workspace;
  const tCommon = UI_COPY[language];

  const [autoRotate, setAutoRotate] = useState(false);
  const [isolateLayer, setIsolateLayer] = useState(true);
  const [hideRoof, setHideRoof] = useState(false);
  const [showMeasures, setShowMeasures] = useState(preferences.showAutoMeasurements);
  const [showRuler, setShowRuler] = useState(preferences.showAutoMeasurements);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [cameraInteraction, setCameraInteraction] = useState<'orbit' | 'pan'>('orbit');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [cameraActionTick, setCameraActionTick] = useState<{
    type: 'zoomIn' | 'zoomOut' | 'center' | 'preset';
    seq: number;
  }>({ type: 'preset', seq: 0 });
  const [inspectedVoxel, setInspectedVoxel] = useState<InspectedVoxel | null>(null);
  const [showSideGuide, setShowSideGuide] = useState(false);
  const [selectedCalloutId, setSelectedCalloutId] = useState<string | null>(null);
  const [blockSpotlightPref, setBlockSpotlightPref] = useState<string | null>(null);

  const totalSteps = Math.max(1, activeProject.steps.length);
  const currentStep = useMemo(() => {
    return (
      activeProject.steps.find((s) => s.index === activeProject.currentStepIndex) ||
      activeProject.steps[0]
    );
  }, [activeProject.steps, activeProject.currentStepIndex]);

  const partGroups = useMemo(() => buildPartGroups(activeProject.voxels), [activeProject.voxels]);
  const partOrder = useMemo(() => partGroups.map((g) => g.id), [partGroups]);
  const spaceMetrics = useMemo(() => computeSpaceMetrics(activeProject.voxels), [activeProject.voxels]);
  const beginnerCallouts = useMemo(
    () => extractBeginnerCallouts(activeProject.voxels),
    [activeProject.voxels]
  );
  const selectedCallout = useMemo(
    () => beginnerCallouts.find((c) => c.id === selectedCalloutId) ?? null,
    [beginnerCallouts, selectedCalloutId]
  );

  const activePartIndex = useMemo(() => {
    const idx = partGroups.findIndex((g) => g.id === activePart);
    return idx >= 0 ? idx : 0;
  }, [partGroups, activePart]);

  const currentPartGroup = partGroups[activePartIndex] ?? partGroups[0];
  const resolvedPartId: BuildPartId = currentPartGroup?.id ?? 'foundation';
  const currentPartStageObj =
    currentPartGroup?.stages.find((s) => s.stage === activePartStage) ??
    currentPartGroup?.stages[0];

  const phaseStackHeight = useMemo(
    () =>
      computePhaseStackHeight(
        activeProject.voxels,
        buildMode,
        activeProject.currentLayer,
        isolateLayer,
        resolvedPartId,
        activePartStage,
        isolatePart
      ),
    [
      activeProject.voxels,
      buildMode,
      activeProject.currentLayer,
      isolateLayer,
      resolvedPartId,
      activePartStage,
      isolatePart,
    ]
  );

  const stackBlockLabel =
    phaseStackHeight === 1
      ? language === 'pt'
        ? 'bloco'
        : 'block'
      : tCommon.projects.blocks;

  const totalSubSteps = Math.max(1, partGroups.length * 3);
  const currentSubStepNumber = activePartIndex * 3 + activePartStage;

  const progressPct =
    buildMode === 'parts'
      ? Math.round((currentSubStepNumber / totalSubSteps) * 100)
      : Math.round((activeProject.currentStepIndex / totalSteps) * 100);

  const activeMaterials =
    buildMode === 'parts'
      ? (currentPartStageObj?.materials.length
          ? currentPartStageObj.materials
          : currentPartGroup?.materials) ?? []
      : currentStep?.materials ?? [];

  React.useEffect(() => {
    setBlockSpotlightPref(null);
  }, [activeProject.id, buildMode, resolvedPartId, activePartStage, activeProject.currentLayer]);

  const effectiveFocusedBlockId = useMemo(() => {
    if (buildMode === 'parts' && resolvedPartId === 'marking') return null;
    if (blockSpotlightPref === 'ALL') return null;
    if (blockSpotlightPref && activeMaterials.some((m) => m.blockId === blockSpotlightPref)) {
      return blockSpotlightPref;
    }
    return activeMaterials[0]?.blockId ?? null;
  }, [buildMode, resolvedPartId, blockSpotlightPref, activeMaterials]);

  const focusedBlockStats = useMemo(
    () =>
      computeFocusedBlockStats(
        activeProject.voxels,
        buildMode,
        activeProject.currentLayer,
        activeProject.currentStepIndex,
        resolvedPartId,
        activePartStage,
        effectiveFocusedBlockId
      ),
    [
      activeProject.voxels,
      buildMode,
      activeProject.currentLayer,
      activeProject.currentStepIndex,
      resolvedPartId,
      activePartStage,
      effectiveFocusedBlockId,
    ]
  );

  const focusedBlockDef = effectiveFocusedBlockId
    ? getBlockDef(effectiveFocusedBlockId)
    : null;
  const focusedMatEntry = effectiveFocusedBlockId
    ? activeMaterials.find((m) => m.blockId === effectiveFocusedBlockId) ?? activeMaterials[0]
    : activeMaterials[0];

  const primaryMat = focusedMatEntry ?? activeMaterials[0];
  const primaryDef = primaryMat ? getBlockDef(primaryMat.blockId) : null;

  const selectPartAndFrame = (partId: BuildPartId, stage: PartStage = 1) => {
    onChangeActivePart(partId);
    onChangeActivePartStage(stage);
    const grp = partGroups.find((g) => g.id === partId);
    if (grp) {
      setCameraPreset(grp.cameraPreset);
      setCameraActionTick((p) => ({ type: 'preset', seq: p.seq + 1 }));
    }
  };

  const handleStepDelta = (delta: number) => {
    if (buildMode === 'parts') {
      if (delta > 0) {
        if (activePartStage < 3) {
          onChangeActivePartStage((activePartStage + 1) as PartStage);
          return;
        }
        const nextIdx = activePartIndex + 1;
        if (nextIdx < partGroups.length) {
          selectPartAndFrame(partGroups[nextIdx].id, 1);
        }
      } else if (delta < 0) {
        if (activePartStage > 1) {
          onChangeActivePartStage((activePartStage - 1) as PartStage);
          return;
        }
        const prevIdx = activePartIndex - 1;
        if (prevIdx >= 0) {
          selectPartAndFrame(partGroups[prevIdx].id, 3);
        }
      }
      return;
    }

    const target = Math.max(1, Math.min(totalSteps, activeProject.currentStepIndex + delta));
    const stepObj = activeProject.steps.find((s) => s.index === target);
    onUpdateProjectProgress(
      activeProject.id,
      target,
      stepObj ? stepObj.targetLayer : activeProject.currentLayer
    );
  };

  const maxScrubValue = buildMode === 'parts' ? totalSubSteps : totalSteps;
  const currentScrubValue =
    buildMode === 'parts' ? currentSubStepNumber : activeProject.currentStepIndex;

  const handleScrubChange = (rawVal: number) => {
    const val = Math.max(1, Math.min(maxScrubValue, Math.round(rawVal)));
    if (buildMode === 'parts') {
      if (partGroups.length === 0) return;
      const zeroBased = val - 1;
      const partIdx = Math.min(partGroups.length - 1, Math.floor(zeroBased / 3));
      const stage = ((zeroBased % 3) + 1) as PartStage;
      const targetGrp = partGroups[partIdx];
      if (targetGrp) {
        onChangeActivePart(targetGrp.id);
        onChangeActivePartStage(stage);
      }
    } else {
      const stepObj = activeProject.steps.find((s) => s.index === val);
      onUpdateProjectProgress(
        activeProject.id,
        val,
        stepObj ? stepObj.targetLayer : activeProject.currentLayer
      );
    }
  };

  const handleRestartProject = () => {
    onUpdateProjectProgress(activeProject.id, 1, 1);
    const firstPart = partGroups[0];
    onChangeActivePart(firstPart ? firstPart.id : 'marking');
    onChangeActivePartStage(1);
    setCameraPreset(firstPart ? firstPart.cameraPreset : 'isometric');
    setCameraActionTick((p) => ({ type: 'preset', seq: p.seq + 1 }));
  };

  const isPrevDisabled =
    buildMode === 'parts'
      ? activePartIndex <= 0 && activePartStage <= 1
      : activeProject.currentStepIndex <= 1;
  const isFinalStep =
    buildMode === 'parts'
      ? activePartIndex >= partGroups.length - 1 && activePartStage >= 3
      : activeProject.currentStepIndex >= totalSteps;

  const stageLabelShort = (st: PartStage) =>
    st === 1 ? t.stageStartShort : st === 2 ? t.stageMidShort : t.stageEndShort;

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-surface text-on-surface select-none">
      {/* Unobstructed Fullscreen 3D Viewport */}
      <VoxelViewport3D
        voxels={activeProject.voxels}
        currentLayer={activeProject.currentLayer}
        maxLayer={activeProject.totalLayers}
        activeStepIndex={activeProject.currentStepIndex}
        isolateLayer={isolateLayer}
        hideRoof={hideRoof}
        showHoloGuides={preferences.showHoloGuides}
        autoRotate={autoRotate}
        cameraPreset={cameraPreset}
        cameraActionTick={cameraActionTick}
        language={language}
        buildMode={buildMode}
        activePart={resolvedPartId}
        activePartStage={activePartStage}
        isolatePart={isolatePart}
        partOrder={partOrder}
        showRuler={showRuler}
        showFloorFrontArrow={true}
        showCompass={true}
        highlightedCallout={showSideGuide ? selectedCallout : null}
        interactionMode={cameraInteraction}
        focusedBlockId={effectiveFocusedBlockId}
        onSelectVoxel={setInspectedVoxel}
        className="w-full h-full"
      />

      {/* Minimalist Top Bar (Solid surface-container-lowest/95, no backdrop-blur over canvas) */}
      <header className="absolute top-3 left-3 right-3 md:top-5 md:left-6 md:right-6 z-30 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="md:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container-lowest/95 text-on-surface border border-outline-variant/30 ambient-shadow text-xs font-bold active:scale-95 transition-all cursor-pointer"
          >
            <MaterialIcon name="close" size={16} />
            <span>{language === 'pt' ? 'Sair' : 'Exit'}</span>
          </button>

          <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-full bg-surface-container-lowest/95 border border-outline-variant/30 ambient-shadow">
            <div className="w-7 h-7 rounded-full bg-primary-fixed text-primary flex items-center justify-center shrink-0">
              <MaterialIcon name="deployed_code" filled size={16} />
            </div>
            <span className="font-display font-bold text-sm text-on-surface">
              {activeProject.title}
            </span>
            <span className="text-xs font-semibold text-on-surface-variant">• Modo Foco 3D</span>
          </div>
        </div>

        {/* Center: Step / Sub-project & Stage Pill */}
        <div className="pointer-events-auto flex items-center gap-3 px-4 py-2 rounded-full bg-surface-container-lowest/95 border border-outline-variant/30 ambient-shadow max-w-[60vw]">
          <span className="text-xs font-bold text-primary truncate">
            {buildMode === 'parts'
              ? `${
                  language === 'pt' ? currentPartGroup?.titlePt : currentPartGroup?.titleEn
                } • ${stageLabelShort(activePartStage)}`
              : language === 'pt'
                ? `Etapa ${activeProject.currentStepIndex} de ${totalSteps}`
                : `Step ${activeProject.currentStepIndex} of ${totalSteps}`}
          </span>
          <span className="hidden sm:inline text-outline-variant">|</span>
          <span className="hidden sm:inline text-xs font-bold text-on-surface whitespace-nowrap tabular-nums">
            {buildMode === 'parts'
              ? `${currentPartStageObj?.voxelCount ?? 0} ${tCommon.projects.blocks}`
              : `${tCommon.projects.layer} ${activeProject.currentLayer}`}
          </span>
          <div className="hidden md:block w-24 h-1.5 rounded-full bg-surface-container overflow-hidden shrink-0">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Right: Mobile Tools Popover & Desktop Exit Button */}
        <div className="pointer-events-auto relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => setToolsOpen((o) => !o)}
            aria-label={language === 'pt' ? 'Ferramentas' : 'Tools'}
            className={`md:hidden w-9 h-9 rounded-full flex items-center justify-center border ambient-shadow cursor-pointer transition-colors ${
              toolsOpen
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-surface-container-lowest/95 text-on-surface border-outline-variant/30'
            }`}
          >
            <MaterialIcon name="tune" size={18} />
          </button>

          {toolsOpen && (
            <div className="md:hidden absolute right-0 top-11 w-60 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 p-3.5 ambient-shadow-lg space-y-2.5 z-40">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-surface-container-low">
                <button
                  type="button"
                  onClick={() => onChangeBuildMode('layers')}
                  className={`py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                    buildMode === 'layers'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant'
                  }`}
                >
                  {t.modeLayersShort}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeBuildMode('parts')}
                  className={`py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                    buildMode === 'parts'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant'
                  }`}
                >
                  {t.modePartsShort}
                </button>
              </div>
              <label className="flex items-center justify-between text-xs font-bold text-on-surface cursor-pointer">
                <span>{t.measurements}</span>
                <input
                  type="checkbox"
                  checked={showMeasures}
                  onChange={(e) => setShowMeasures(e.target.checked)}
                  className="accent-primary w-4 h-4"
                />
              </label>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-on-surface">{t.nextStepGhost}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.showHoloGuides}
                  onClick={onToggleHoloGuides}
                  className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                    preferences.showHoloGuides ? 'bg-primary' : 'bg-surface-container-highest'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                      preferences.showHoloGuides ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
              <label className="flex items-center justify-between text-xs font-bold text-on-surface cursor-pointer">
                <span>{t.rulerToggle}</span>
                <input
                  type="checkbox"
                  checked={showRuler}
                  onChange={(e) => setShowRuler(e.target.checked)}
                  className="accent-primary w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between text-xs font-bold text-on-surface cursor-pointer">
                <span>{t.hideRoof}</span>
                <input
                  type="checkbox"
                  checked={hideRoof}
                  onChange={(e) => setHideRoof(e.target.checked)}
                  className="accent-primary w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between text-xs font-bold text-on-surface cursor-pointer">
                <span>{t.tagsToggle}</span>
                <input
                  type="checkbox"
                  checked={showSideGuide}
                  onChange={(e) => setShowSideGuide(e.target.checked)}
                  className="accent-primary w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between text-xs font-bold text-on-surface cursor-pointer">
                <span>{t.cameraControlPan}</span>
                <input
                  type="checkbox"
                  checked={cameraInteraction === 'pan'}
                  onChange={(e) => setCameraInteraction(e.target.checked ? 'pan' : 'orbit')}
                  className="accent-primary w-4 h-4"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setCameraPreset('bottom');
                  setCameraActionTick((p) => ({ type: 'preset', seq: p.seq + 1 }));
                  setToolsOpen(false);
                }}
                className="w-full py-1.5 px-3 rounded-full bg-primary-fixed text-primary text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MaterialIcon name="vertical_align_top" size={15} />
                <span>{t.bottom}</span>
              </button>
              <label className="flex items-center justify-between text-xs font-bold text-on-surface cursor-pointer">
                <span>{buildMode === 'parts' ? t.isolatePart : t.isolateLayer}</span>
                <input
                  type="checkbox"
                  checked={buildMode === 'parts' ? isolatePart : isolateLayer}
                  onChange={(e) =>
                    buildMode === 'parts'
                      ? onChangeIsolatePart(e.target.checked)
                      : setIsolateLayer(e.target.checked)
                  }
                  className="accent-primary w-4 h-4"
                />
              </label>
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('workspace')}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-lowest/95 text-on-surface border border-outline-variant/30 ambient-shadow text-xs font-bold hover:bg-surface-container-low active:scale-95 transition-all cursor-pointer whitespace-nowrap"
          >
            <MaterialIcon name="fullscreen_exit" size={18} />
            <span>{t.exitFocus}</span>
          </button>
        </div>
      </header>

      {/* Auto-Measurements Badge when active */}
      {showMeasures && (
        <div className="absolute top-16 left-4 md:top-20 md:left-6 z-20 pointer-events-none flex flex-wrap gap-2">
          <span className="px-3 py-1 rounded-full bg-mint-soft/95 border border-emerald-500/25 text-[11px] font-mono font-bold text-emerald-900 shadow-sm">
            {t.lotSpaceLabel}: {spaceMetrics.terrainWidth}×{spaceMetrics.terrainLength}
          </span>
          <span className="px-3 py-1 rounded-full bg-surface-container-lowest/95 border border-outline-variant/30 text-[11px] font-mono font-semibold text-on-surface shadow-sm">
            {t.houseSpaceLabel}: {spaceMetrics.houseWidth}×{spaceMetrics.houseLength}
            {buildMode === 'parts' && resolvedPartId === 'marking' && activePartStage === 3
              ? `×${spaceMetrics.totalHeight}`
              : ''}
          </span>
          <span className="px-3 py-1 rounded-full bg-primary-fixed/95 border border-primary/25 text-[11px] font-mono font-bold text-primary shadow-sm">
            {t.stackHeightLabel}: ↑ {phaseStackHeight} {stackBlockLabel}
          </span>
          {inspectedVoxel && (
            <span className="px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-mono font-bold shadow-sm">
              {inspectedVoxel.name} ({inspectedVoxel.x},{inspectedVoxel.y},{inspectedVoxel.z})
            </span>
          )}
        </div>
      )}

      {/* Side-Positioned Orientation Guide Card (strictly on left edge, never over 3D model) */}
      {showSideGuide && beginnerCallouts.length > 0 && (
        <aside className="absolute left-3 md:left-6 top-28 md:top-32 z-30 w-[220px] sm:w-[242px] max-h-[calc(100%-14rem)] overflow-y-auto no-scrollbar bg-surface-container-lowest/95 border border-outline-variant/30 rounded-2xl p-3 ambient-shadow-lg space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <MaterialIcon name="explore" size={16} className="text-tertiary shrink-0" />
              <h3 className="font-display font-bold text-xs text-on-surface truncate">
                {t.sideGuideTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowSideGuide(false);
                setSelectedCalloutId(null);
              }}
              className="text-on-surface-variant hover:text-primary cursor-pointer shrink-0"
              aria-label="Fechar guia lateral"
            >
              <MaterialIcon name="close" size={15} />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {beginnerCallouts.map((tag) => {
              const active = selectedCalloutId === tag.id;
              const chipTone =
                tag.kind === 'front' || tag.kind === 'door'
                  ? active
                    ? 'bg-tertiary text-on-tertiary border-tertiary'
                    : 'bg-tertiary-fixed/80 text-on-tertiary-fixed border-tertiary/30 hover:bg-tertiary-fixed'
                  : tag.kind === 'decor'
                    ? active
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-mint-soft/80 text-on-mint-soft border-emerald-400/35 hover:bg-mint-soft'
                    : active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low text-on-surface border-outline-variant/30 hover:bg-primary-fixed/60';

              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => {
                    if (active) {
                      setSelectedCalloutId(null);
                    } else {
                      setSelectedCalloutId(tag.id);
                      setCameraPreset(tag.cameraPreset);
                      setCameraActionTick((p) => ({ type: 'preset', seq: p.seq + 1 }));
                    }
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold transition-colors cursor-pointer ${chipTone}`}
                >
                  <MaterialIcon name={tag.icon} size={12} />
                  <span>{language === 'pt' ? tag.shortLabelPt : tag.shortLabelEn}</span>
                </button>
              );
            })}
          </div>

          {selectedCallout ? (
            <div className="pt-2 border-t border-outline-variant/25 space-y-2">
              <p className="font-display font-bold text-xs text-on-surface leading-tight">
                {language === 'pt' ? selectedCallout.titlePt : selectedCallout.titleEn}
              </p>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                {language === 'pt' ? selectedCallout.commentPt : selectedCallout.commentEn}
              </p>
              <button
                type="button"
                onClick={() => {
                  onChangeBuildMode('parts');
                  onChangeActivePart(selectedCallout.targetPartId);
                  onChangeActivePartStage(1);
                  setCameraPreset(selectedCallout.cameraPreset);
                  setCameraActionTick((p) => ({ type: 'preset', seq: p.seq + 1 }));
                }}
                className="w-full inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-primary text-on-primary text-[11px] font-bold hover:bg-primary-container transition-colors cursor-pointer"
              >
                <span>{t.tagFocusBtn}</span>
              </button>
            </div>
          ) : (
            <p className="text-[11px] text-on-surface-variant leading-snug">{t.tagHintNote}</p>
          )}
        </aside>
      )}

      {/* Floating Tactile Bottom Dock */}
      <div className="absolute bottom-4 md:bottom-6 left-3 right-3 md:left-1/2 md:right-auto md:-translate-x-1/2 z-30 flex flex-col items-center gap-2">
        {/* Sub-project Strip + Começo/Meio/Fim Sub-stage Toggle in Parts Mode */}
        {buildMode === 'parts' && (
          <div className="max-w-full flex flex-col items-center gap-1.5">
            <div className="max-w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar px-2 py-1.5 rounded-full bg-surface-container-lowest/95 border border-outline-variant/30 ambient-shadow">
              {partGroups.map((grp) => {
                const selected = grp.id === resolvedPartId;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => selectPartAndFrame(grp.id, 1)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-primary text-on-primary shadow-sm'
                        : grp.isFinishing
                          ? 'bg-tertiary-fixed/70 text-on-tertiary-fixed hover:bg-tertiary-fixed'
                          : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
                    }`}
                  >
                    <MaterialIcon name={grp.icon} size={14} />
                    <span>{language === 'pt' ? grp.titlePt : grp.titleEn}</span>
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-container-lowest/95 border border-outline-variant/30 ambient-shadow">
              {([1, 2, 3] as PartStage[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onChangeActivePartStage(st)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                    activePartStage === st
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {stageLabelShort(st)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Current Step / Sub-stage Material OR Marking Info Pill */}
        {buildMode === 'parts' && resolvedPartId === 'marking' ? (
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-surface-container-lowest/95 border border-emerald-500/30 ambient-shadow max-w-full">
            <MaterialIcon name="straighten" size={16} className="text-emerald-700 shrink-0" />
            <span className="text-xs font-bold text-on-surface truncate">
              {language === 'pt' ? currentPartStageObj?.titlePt : currentPartStageObj?.titleEn}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-mint-soft text-on-mint-soft text-[11px] font-mono font-bold shrink-0">
              {spaceMetrics.terrainWidth}×{spaceMetrics.terrainLength} → {spaceMetrics.houseWidth}×
              {spaceMetrics.houseLength}
            </span>
          </div>
        ) : (
          primaryMat &&
          primaryDef && (
            <div className="flex flex-col items-center gap-1.5 max-w-full">
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-surface-container-lowest/95 border-2 border-amber-400/70 ambient-shadow max-w-full">
                <span
                  className="w-5 h-5 rounded-md shrink-0 border-2 border-amber-500"
                  style={{
                    backgroundColor: (focusedBlockDef ?? primaryDef).colorHex,
                    boxShadow: `inset 0 0 0 2px ${(focusedBlockDef ?? primaryDef).accentHex}`,
                  }}
                />
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full shrink-0">
                  <MaterialIcon name="star" filled size={11} />
                  <span>
                    {effectiveFocusedBlockId
                      ? language === 'pt'
                        ? 'Em destaque'
                        : 'Spotlight'
                      : t.allBlocksChip}
                  </span>
                </span>
                <span className="text-xs font-bold text-on-surface truncate">
                  {language === 'pt'
                    ? (focusedBlockDef ?? primaryDef).namePt
                    : (focusedBlockDef ?? primaryDef).nameEn}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-primary text-[11px] font-bold tabular-nums shrink-0">
                  ↑ {focusedBlockStats?.maxColumnStack ?? phaseStackHeight} {t.spotlightPerColumn}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold tabular-nums shrink-0">
                  ×{focusedBlockStats?.totalCount ?? primaryMat.count}
                </span>
              </div>

              {activeMaterials.length > 1 && (
                <div className="max-w-full flex items-center gap-1 overflow-x-auto no-scrollbar px-2 py-1 rounded-full bg-surface-container-lowest/95 border border-outline-variant/25 ambient-shadow">
                  {activeMaterials.map((m) => {
                    const def = getBlockDef(m.blockId);
                    const active = m.blockId === effectiveFocusedBlockId;
                    return (
                      <button
                        key={m.blockId}
                        type="button"
                        onClick={() => setBlockSpotlightPref(m.blockId)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-colors shrink-0 cursor-pointer ${
                          active
                            ? 'bg-amber-500 text-white'
                            : 'text-on-surface hover:bg-surface-container-low'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-xs border border-black/20"
                          style={{ backgroundColor: def.colorHex }}
                        />
                        <span>{language === 'pt' ? def.namePt : def.nameEn}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setBlockSpotlightPref('ALL')}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 cursor-pointer ${
                      effectiveFocusedBlockId === null
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    {t.allBlocksChip}
                  </button>
                </div>
              )}
            </div>
          )
        )}

        {/* Draggable Progress Scrubber + Restart Pill */}
        <div className="w-full md:w-[440px] flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-surface-container-lowest/95 border border-outline-variant/30 ambient-shadow">
          <button
            type="button"
            onClick={handleRestartProject}
            title={t.restartProjectTitle}
            aria-label={t.restartProjectTitle}
            className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-tertiary-fixed/75 text-on-tertiary-fixed text-xs font-bold hover:bg-tertiary-fixed active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <MaterialIcon name="restart_alt" size={17} />
            <span>{t.restartProject}</span>
          </button>
          <ProjectProgressScrubber
            value={currentScrubValue}
            max={maxScrubValue}
            progressPct={progressPct}
            onChange={handleScrubChange}
            ariaLabel={t.scrubProgressLabel}
            className="flex-1 min-w-0"
          />
        </div>

        {/* Mobile Ergonomic Two-Button Bar */}
        <div className="md:hidden w-full grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleStepDelta(-1)}
            disabled={isPrevDisabled}
            className="h-14 rounded-full bg-surface-container-lowest/95 text-on-surface border border-outline-variant/30 ambient-shadow-lg font-display font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-40 active:scale-95 transition-all cursor-pointer"
          >
            <MaterialIcon name="arrow_back" size={20} />
            <span>{t.prevStep}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (isFinalStep) {
                onNavigate('workspace');
              } else {
                handleStepDelta(1);
              }
            }}
            className="h-14 rounded-full bg-primary text-on-primary ambient-shadow-lg font-display font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
          >
            <span>{isFinalStep ? t.exitFocus : t.completeStep}</span>
          </button>
        </div>

        {/* Desktop Comprehensive Floating Dock */}
        <div className="hidden md:flex flex-wrap justify-center max-w-[calc(100vw-2.5rem)] items-center gap-1.5 px-3 py-2 rounded-3xl xl:rounded-full bg-surface-container-lowest/95 border border-outline-variant/30 ambient-shadow-lg">
          <button
            type="button"
            onClick={() => onChangeBuildMode(buildMode === 'parts' ? 'layers' : 'parts')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-primary-fixed text-primary hover:bg-primary hover:text-on-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <MaterialIcon name={buildMode === 'parts' ? 'view_quilt' : 'layers'} size={17} />
            <span>{buildMode === 'parts' ? t.modePartsShort : t.modeLayersShort}</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              autoRotate
                ? 'bg-primary-fixed text-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            <MaterialIcon name="360" size={18} />
            <span>{t.rotate360}</span>
          </button>

          <button
            type="button"
            onClick={() => setCameraInteraction((m) => (m === 'pan' ? 'orbit' : 'pan'))}
            title={t.cameraControlPan}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              cameraInteraction === 'pan'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            <MaterialIcon name="pan_tool" size={16} />
            <span>{t.cameraControlPan}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCameraPreset('bottom');
              setCameraActionTick((p) => ({ type: 'preset', seq: p.seq + 1 }));
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              cameraPreset === 'bottom'
                ? 'bg-primary-fixed text-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            <MaterialIcon name="vertical_align_top" size={16} />
            <span>{t.bottom}</span>
          </button>

          <button
            type="button"
            onClick={() => setCameraActionTick((p) => ({ type: 'center', seq: p.seq + 1 }))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold text-on-surface-variant hover:bg-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
          >
            <MaterialIcon name="center_focus_strong" size={18} />
            <span>{t.centerModel}</span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={preferences.showHoloGuides}
            onClick={onToggleHoloGuides}
            title={t.nextStepGhostDesc}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              preferences.showHoloGuides
                ? 'bg-primary-fixed text-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            <MaterialIcon name="check_box_outline_blank" size={16} />
            <span>{t.nextStepGhost}</span>
            <span
              className={`inline-flex items-center w-7 h-4 rounded-full p-0.5 transition-colors ${
                preferences.showHoloGuides ? 'bg-primary' : 'bg-outline-variant/60'
              }`}
            >
              <span
                className={`w-3 h-3 rounded-full bg-white shadow transition-transform ${
                  preferences.showHoloGuides ? 'translate-x-3' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowRuler((r) => !r)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              showRuler
                ? 'bg-primary-fixed text-primary'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            <MaterialIcon name="straighten" size={18} />
            <span>{t.rulerToggle}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSideGuide((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              showSideGuide
                ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            <MaterialIcon name="explore" size={16} />
            <span>{t.tagsToggle}</span>
          </button>

          <button
            type="button"
            onClick={() => setHideRoof((h) => !h)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              hideRoof
                ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            <MaterialIcon name="roofing" size={18} />
            <span>{t.hideRoof}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              buildMode === 'parts'
                ? onChangeIsolatePart(!isolatePart)
                : setIsolateLayer((i) => !i)
            }
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              (buildMode === 'parts' ? isolatePart : isolateLayer)
                ? 'bg-secondary-fixed text-on-secondary-fixed'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            <MaterialIcon name="filter_center_focus" size={18} />
            <span>{buildMode === 'parts' ? t.isolatePart : t.isolateLayer}</span>
          </button>

          <div className="h-6 w-px bg-outline-variant/40 mx-1" />

          <button
            type="button"
            onClick={() => handleStepDelta(-1)}
            disabled={isPrevDisabled}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-low text-on-surface text-xs font-bold disabled:opacity-40 hover:bg-surface-container transition-all cursor-pointer whitespace-nowrap"
          >
            <MaterialIcon name="arrow_back" size={16} />
            <span>{t.prevStep}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (isFinalStep) {
                onNavigate('workspace');
              } else {
                handleStepDelta(1);
              }
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-primary text-on-primary text-xs font-bold hover:bg-primary-container active:scale-95 transition-all cursor-pointer whitespace-nowrap shadow-sm"
          >
            <span>{isFinalStep ? t.exitFocus : t.completeStep}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
