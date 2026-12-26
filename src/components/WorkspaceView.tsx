import React, { useEffect, useMemo, useState } from 'react';
import {
  AppPreferences,
  BuildMode,
  BuildPartId,
  CameraPreset,
  Language,
  PartStage,
  ScreenId,
  UserProfile,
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
import { StudioSidebar } from './StudioSidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { InspectedVoxel, VoxelViewport3D } from './VoxelViewport3D';
import { ProjectProgressScrubber } from './ProjectProgressScrubber';

interface WorkspaceViewProps {
  projects: VoxelProject[];
  activeProject: VoxelProject;
  onSelectProject: (id: string) => void;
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
  onChangeLanguage: (lang: Language) => void;
  preferences: AppPreferences;
  user: UserProfile;
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  projects,
  activeProject,
  onSelectProject,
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
  onChangeLanguage,
  preferences,
  user,
}) => {
  const t = UI_COPY[language].workspace;
  const tCommon = UI_COPY[language];

  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isolateLayer, setIsolateLayer] = useState(false);
  const [hideRoof, setHideRoof] = useState(false);
  const [cameraInteraction, setCameraInteraction] = useState<'orbit' | 'pan'>('orbit');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [cameraActionTick, setCameraActionTick] = useState<{
    type: 'zoomIn' | 'zoomOut' | 'center' | 'preset';
    seq: number;
  }>({ type: 'preset', seq: 0 });
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState<1 | 1.5 | 2>(1);
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(true);
  const [inspectedVoxel, setInspectedVoxel] = useState<InspectedVoxel | null>(null);
  const [showRuler, setShowRuler] = useState(preferences.showAutoMeasurements);
  const [showSideGuide, setShowSideGuide] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [selectedCalloutId, setSelectedCalloutId] = useState<string | null>(null);
  const [blockSpotlightPref, setBlockSpotlightPref] = useState<string | null>(null);

  // Layer mode calculations
  const totalSteps = Math.max(1, activeProject.steps.length);
  const currentStep = useMemo(() => {
    return (
      activeProject.steps.find((s) => s.index === activeProject.currentStepIndex) ||
      activeProject.steps[0]
    );
  }, [activeProject.steps, activeProject.currentStepIndex]);

  // Parts mode & spatial orientation calculations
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

  const triggerCamera = (
    type: 'zoomIn' | 'zoomOut' | 'center' | 'preset',
    preset?: CameraPreset
  ) => {
    if (preset) setCameraPreset(preset);
    setCameraActionTick((prev) => ({ type, seq: prev.seq + 1 }));
  };

  const handleSelectPart = (
    partId: BuildPartId,
    targetStage: PartStage = 1,
    snapCamera = true
  ) => {
    setIsPlaying(false);
    onChangeActivePart(partId);
    onChangeActivePartStage(targetStage);
    if (snapCamera) {
      const targetGroup = partGroups.find((g) => g.id === partId);
      if (targetGroup) {
        triggerCamera('preset', targetGroup.cameraPreset);
      }
    }
  };

  const handleStepPartSubStageDelta = (delta: number) => {
    if (partGroups.length === 0) return;
    if (delta > 0) {
      if (activePartStage < 3) {
        onChangeActivePartStage((activePartStage + 1) as PartStage);
        return;
      }
      const nextIdx = activePartIndex + 1;
      if (nextIdx < partGroups.length) {
        handleSelectPart(partGroups[nextIdx].id, 1, true);
      }
    } else if (delta < 0) {
      if (activePartStage > 1) {
        onChangeActivePartStage((activePartStage - 1) as PartStage);
        return;
      }
      const prevIdx = activePartIndex - 1;
      if (prevIdx >= 0) {
        handleSelectPart(partGroups[prevIdx].id, 3, true);
      }
    }
  };

  const maxScrubValue = buildMode === 'parts' ? totalSubSteps : totalSteps;
  const currentScrubValue =
    buildMode === 'parts' ? currentSubStepNumber : activeProject.currentStepIndex;

  const handleScrubChange = (rawVal: number) => {
    setIsPlaying(false);
    const val = Math.max(1, Math.min(maxScrubValue, Math.round(rawVal)));
    if (buildMode === 'parts') {
      if (partGroups.length === 0) return;
      const zeroBased = val - 1;
      const partIdx = Math.min(partGroups.length - 1, Math.floor(zeroBased / 3));
      const stage = ((zeroBased % 3) + 1) as PartStage;
      const targetGroup = partGroups[partIdx];
      if (targetGroup) {
        onChangeActivePart(targetGroup.id);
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
    setIsPlaying(false);
    onUpdateProjectProgress(activeProject.id, 1, 1);
    const firstPart = partGroups[0];
    onChangeActivePart(firstPart ? firstPart.id : 'marking');
    onChangeActivePartStage(1);
    triggerCamera('preset', firstPart ? firstPart.cameraPreset : 'isometric');
  };

  // Auto-playback step / sub-stage timer
  useEffect(() => {
    if (!isPlaying) return;
    const delayMs = Math.round(2200 / playSpeed);
    const timer = window.setInterval(() => {
      if (buildMode === 'parts') {
        if (activePartStage < 3) {
          onChangeActivePartStage((activePartStage + 1) as PartStage);
          return;
        }
        const nextIdx = activePartIndex + 1;
        if (nextIdx >= partGroups.length) {
          setIsPlaying(false);
          return;
        }
        const nextPart = partGroups[nextIdx];
        if (nextPart) {
          onChangeActivePart(nextPart.id);
          onChangeActivePartStage(1);
          triggerCamera('preset', nextPart.cameraPreset);
        }
      } else {
        const nextStepIdx = activeProject.currentStepIndex + 1;
        if (nextStepIdx > totalSteps) {
          setIsPlaying(false);
          return;
        }
        const stepObj = activeProject.steps.find((s) => s.index === nextStepIdx);
        onUpdateProjectProgress(
          activeProject.id,
          nextStepIdx,
          stepObj ? stepObj.targetLayer : activeProject.currentLayer
        );
      }
    }, delayMs);

    return () => window.clearInterval(timer);
  }, [
    isPlaying,
    playSpeed,
    buildMode,
    activePartIndex,
    activePartStage,
    partGroups,
    onChangeActivePart,
    onChangeActivePartStage,
    activeProject.id,
    activeProject.currentStepIndex,
    activeProject.currentLayer,
    activeProject.steps,
    totalSteps,
    onUpdateProjectProgress,
  ]);

  const handleSelectStep = (stepIdx: number) => {
    setIsPlaying(false);
    const clamped = Math.max(1, Math.min(totalSteps, stepIdx));
    const stepObj = activeProject.steps.find((s) => s.index === clamped);
    onUpdateProjectProgress(
      activeProject.id,
      clamped,
      stepObj ? stepObj.targetLayer : activeProject.currentLayer
    );
  };

  const handleLayerChange = (nextLayer: number) => {
    setIsPlaying(false);
    const clamped = Math.max(1, Math.min(activeProject.totalLayers, nextLayer));
    const matchingStep =
      [...activeProject.steps].reverse().find((s) => s.targetLayer <= clamped) ||
      activeProject.steps[0];
    onUpdateProjectProgress(
      activeProject.id,
      matchingStep ? matchingStep.index : activeProject.currentStepIndex,
      clamped
    );
  };

  const cycleSpeed = () => {
    setPlaySpeed((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 2 : 1));
  };

  const activeMaterials =
    buildMode === 'parts'
      ? (currentPartStageObj?.materials.length
          ? currentPartStageObj.materials
          : currentPartGroup?.materials) ?? []
      : currentStep?.materials ?? [];

  useEffect(() => {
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

  const primaryMaterial = focusedMatEntry ?? activeMaterials[0];
  const primaryBlockDef = primaryMaterial ? getBlockDef(primaryMaterial.blockId) : null;

  const isPrevDisabled =
    buildMode === 'parts'
      ? activePartIndex <= 0 && activePartStage <= 1
      : activeProject.currentStepIndex <= 1;
  const isNextDisabled =
    buildMode === 'parts'
      ? activePartIndex >= partGroups.length - 1 && activePartStage >= 3
      : activeProject.currentStepIndex >= totalSteps;

  const stageLabelShort = (st: PartStage) =>
    st === 1 ? t.stageStartShort : st === 2 ? t.stageMidShort : t.stageEndShort;

  return (
    <div className="min-h-screen md:h-screen w-full flex flex-col md:flex-row bg-surface text-on-surface overflow-hidden">
      {/* Desktop Collapsible Sidebar */}
      <StudioSidebar
        activeScreen="workspace"
        onNavigate={onNavigate}
        language={language}
        onChangeLanguage={onChangeLanguage}
        user={user}
        activeProject={activeProject}
        collapsible
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 h-14 bg-surface border-b border-outline-variant/25 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-surface-container-low cursor-pointer shrink-0"
            aria-label={language === 'pt' ? 'Voltar para projetos' : 'Back to projects'}
          >
            <MaterialIcon name="arrow_back" size={20} />
          </button>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-sm text-on-surface truncate">
              {activeProject.title}
            </h1>
            <p className="text-[11px] font-semibold text-on-surface-variant truncate">
              {buildMode === 'parts'
                ? `${
                    language === 'pt' ? currentPartGroup?.titlePt : currentPartGroup?.titleEn
                  } • ${stageLabelShort(activePartStage)}`
                : language === 'pt'
                  ? `Etapa ${activeProject.currentStepIndex} de ${totalSteps}`
                  : `Step ${activeProject.currentStepIndex} of ${totalSteps}`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('focus')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-on-primary text-xs font-bold shadow-sm cursor-pointer shrink-0 whitespace-nowrap"
        >
          <MaterialIcon name="fullscreen" size={16} />
          <span>{language === 'pt' ? 'Modo Foco' : 'Focus'}</span>
        </button>
      </header>

      {/* Main 3D Stage */}
      <main className="flex-1 relative flex flex-col h-[calc(100dvh-3.5rem)] md:h-screen overflow-hidden voxel-grid-bg">
        {/* Desktop Floating Top Bar (No backdrop-blur over WebGL) */}
        <header className="hidden md:flex items-center justify-between px-6 py-4 pointer-events-none z-20 shrink-0 gap-3">
          <div className="pointer-events-auto flex items-center gap-3 bg-surface-container-lowest/95 px-4 py-2 rounded-full ambient-shadow border border-outline-variant/25 min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary-fixed text-primary flex items-center justify-center shrink-0">
              <MaterialIcon name="deployed_code" filled size={18} />
            </div>
            <select
              aria-label={language === 'pt' ? 'Selecionar projeto' : 'Select project'}
              value={activeProject.id}
              onChange={(e) => onSelectProject(e.target.value)}
              className="font-display font-bold text-sm text-on-surface bg-transparent focus:outline-none cursor-pointer pr-1 max-w-[165px] truncate"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <span className="h-4 w-px bg-outline-variant/50 shrink-0" />
            <span className="text-xs font-bold text-primary bg-primary-fixed/70 px-3 py-1 rounded-full whitespace-nowrap shrink-0">
              {buildMode === 'parts'
                ? `${
                    language === 'pt' ? currentPartGroup?.titlePt : currentPartGroup?.titleEn
                  } • ${stageLabelShort(activePartStage)}`
                : language === 'pt'
                  ? `Etapa ${activeProject.currentStepIndex} de ${totalSteps}`
                  : `Step ${activeProject.currentStepIndex} of ${totalSteps}`}
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {/* Build Mode Segmented Pill (Layers vs Walls & Parts) */}
            <div className="inline-flex p-1 rounded-full bg-surface-container-lowest/95 ambient-shadow border border-outline-variant/25 shrink-0">
              <button
                type="button"
                onClick={() => onChangeBuildMode('layers')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  buildMode === 'layers'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <MaterialIcon name="layers" size={15} />
                <span>{t.modeLayers}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeBuildMode('parts')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  buildMode === 'parts'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <MaterialIcon name="view_quilt" size={15} />
                <span>{t.modePartsShort}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all ambient-shadow border cursor-pointer whitespace-nowrap shrink-0 ${
                autoRotate
                  ? 'bg-primary-fixed text-primary border-primary/30'
                  : 'bg-surface-container-lowest text-on-surface border-outline-variant/25 hover:bg-surface-container-low'
              }`}
            >
              <MaterialIcon name="360" size={18} />
              <span className="hidden xl:inline">{t.rotate360}</span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={preferences.showHoloGuides}
              onClick={onToggleHoloGuides}
              title={t.nextStepGhostDesc}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all ambient-shadow border cursor-pointer whitespace-nowrap shrink-0 ${
                preferences.showHoloGuides
                  ? 'bg-primary-fixed text-primary border-primary/35'
                  : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant/25 hover:bg-surface-container-low'
              }`}
            >
              <MaterialIcon name="check_box_outline_blank" size={16} />
              <span className="hidden xl:inline">{t.nextStepGhost}</span>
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
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all ambient-shadow border cursor-pointer whitespace-nowrap shrink-0 ${
                showRuler
                  ? 'bg-primary-fixed text-primary border-primary/35'
                  : 'bg-surface-container-lowest text-on-surface border-outline-variant/25 hover:bg-surface-container-low'
              }`}
            >
              <MaterialIcon name="straighten" size={17} />
              <span className="hidden xl:inline">{t.rulerToggle}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSideGuide((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all ambient-shadow border cursor-pointer whitespace-nowrap shrink-0 ${
                showSideGuide
                  ? 'bg-tertiary-fixed text-on-tertiary-fixed border-tertiary/35'
                  : 'bg-surface-container-lowest text-on-surface border-outline-variant/25 hover:bg-surface-container-low'
              }`}
            >
              <MaterialIcon name="explore" size={16} />
              <span className="hidden xl:inline">{t.tagsToggle}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                buildMode === 'parts'
                  ? onChangeIsolatePart(!isolatePart)
                  : setIsolateLayer((i) => !i)
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all ambient-shadow border cursor-pointer whitespace-nowrap shrink-0 ${
                (buildMode === 'parts' ? isolatePart : isolateLayer)
                  ? 'bg-secondary-fixed text-on-secondary-fixed border-secondary/30'
                  : 'bg-surface-container-lowest text-on-surface border-outline-variant/25 hover:bg-surface-container-low'
              }`}
            >
              <MaterialIcon name="filter_center_focus" size={17} />
              <span>{buildMode === 'parts' ? t.isolatePart : t.isolateLayer}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('focus')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-bold ambient-shadow hover:bg-primary-container transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
            >
              <MaterialIcon name="fullscreen" size={18} />
              <span className="hidden lg:inline">{t.focusMode}</span>
            </button>
          </div>
        </header>

        {/* Central WebGL Canvas + Overlays */}
        <div className="flex-1 relative flex items-center justify-center min-h-0">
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

          {/* Desktop Left Floating Vertical Tool Rail */}
          <div className="hidden md:flex flex-col gap-1.5 bg-surface-container-lowest/95 p-2 rounded-full ambient-shadow border border-outline-variant/25 absolute left-6 top-1/2 -translate-y-1/2 z-20">
            <button
              type="button"
              onClick={() => setCameraInteraction('orbit')}
              title={t.cameraControlOrbit}
              aria-label={t.cameraControlOrbit}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                cameraInteraction === 'orbit'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
              }`}
            >
              <MaterialIcon name="3d_rotation" size={20} />
            </button>
            <button
              type="button"
              onClick={() =>
                setCameraInteraction((m) => (m === 'pan' ? 'orbit' : 'pan'))
              }
              title={t.cameraControlPan}
              aria-label={t.cameraControlPan}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                cameraInteraction === 'pan'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
              }`}
            >
              <MaterialIcon name="pan_tool" size={19} />
            </button>
            <button
              type="button"
              onClick={() =>
                buildMode === 'parts'
                  ? handleStepPartSubStageDelta(1)
                  : handleLayerChange(activeProject.currentLayer + 1)
              }
              disabled={isNextDisabled}
              title={
                buildMode === 'parts'
                  ? language === 'pt'
                    ? 'Avançar montagem'
                    : 'Advance assembly'
                  : language === 'pt'
                    ? 'Subir Camada'
                    : 'Layer Up'
              }
              className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-primary disabled:opacity-40 transition-colors cursor-pointer"
            >
              <MaterialIcon name="keyboard_arrow_up" size={22} />
            </button>
            <button
              type="button"
              onClick={() =>
                buildMode === 'parts'
                  ? handleStepPartSubStageDelta(-1)
                  : handleLayerChange(activeProject.currentLayer - 1)
              }
              disabled={isPrevDisabled}
              title={
                buildMode === 'parts'
                  ? language === 'pt'
                    ? 'Voltar etapa'
                    : 'Previous stage'
                  : language === 'pt'
                    ? 'Descer Camada'
                    : 'Layer Down'
              }
              className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-primary disabled:opacity-40 transition-colors cursor-pointer"
            >
              <MaterialIcon name="keyboard_arrow_down" size={22} />
            </button>
            <div className="h-px bg-outline-variant/30 mx-2 my-0.5" />
            <button
              type="button"
              onClick={() => triggerCamera('zoomIn')}
              title="Zoom +"
              className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors cursor-pointer"
            >
              <MaterialIcon name="zoom_in" size={20} />
            </button>
            <button
              type="button"
              onClick={() => triggerCamera('zoomOut')}
              title="Zoom -"
              className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors cursor-pointer"
            >
              <MaterialIcon name="zoom_out" size={20} />
            </button>
            <button
              type="button"
              onClick={() => triggerCamera('center')}
              title={t.centerModel}
              className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors cursor-pointer"
            >
              <MaterialIcon name="center_focus_strong" size={20} />
            </button>
          </div>

          {/* Mobile Floating Controls: Build Mode Toggle + Layer / Part Switcher */}
          <div className="md:hidden absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none z-20">
            <div className="pointer-events-auto inline-flex p-0.5 rounded-full bg-surface-container-lowest/95 ambient-shadow border border-outline-variant/30 shrink-0">
              <button
                type="button"
                onClick={() => onChangeBuildMode('layers')}
                className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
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
                className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  buildMode === 'parts'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant'
                }`}
              >
                {t.modePartsShort}
              </button>
            </div>

            {buildMode === 'layers' ? (
              <div className="pointer-events-auto flex items-center gap-0.5 bg-surface-container-lowest/95 px-1.5 py-1 rounded-full ambient-shadow border border-outline-variant/30">
                <button
                  type="button"
                  onClick={() => handleLayerChange(activeProject.currentLayer - 1)}
                  disabled={activeProject.currentLayer <= 1}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-primary hover:bg-primary-fixed/60 disabled:opacity-40 cursor-pointer"
                  aria-label="Camada anterior"
                >
                  <MaterialIcon name="remove" size={16} />
                </button>
                <span className="px-1.5 text-[11px] font-bold text-on-surface whitespace-nowrap tabular-nums">
                  {tCommon.projects.layer} {activeProject.currentLayer}
                </span>
                <button
                  type="button"
                  onClick={() => handleLayerChange(activeProject.currentLayer + 1)}
                  disabled={activeProject.currentLayer >= activeProject.totalLayers}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-primary hover:bg-primary-fixed/60 disabled:opacity-40 cursor-pointer"
                  aria-label="Próxima camada"
                >
                  <MaterialIcon name="add" size={16} />
                </button>
              </div>
            ) : (
              <div className="pointer-events-auto flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onChangeIsolatePart(!isolatePart)}
                  className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold ambient-shadow border cursor-pointer whitespace-nowrap ${
                    isolatePart
                      ? 'bg-secondary-fixed text-on-secondary-fixed border-secondary/30'
                      : 'bg-surface-container-lowest text-on-surface border-outline-variant/30'
                  }`}
                >
                  {isolatePart ? t.isolatePart : t.stackParts}
                </button>
              </div>
            )}

            <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                role="switch"
                aria-checked={preferences.showHoloGuides}
                onClick={onToggleHoloGuides}
                className={`w-8 h-8 rounded-full flex items-center justify-center ambient-shadow border cursor-pointer ${
                  preferences.showHoloGuides
                    ? 'bg-primary-fixed text-primary border-primary/35'
                    : 'bg-surface-container-lowest text-on-surface border-outline-variant/30'
                }`}
                aria-label={t.nextStepGhost}
                title={t.nextStepGhost}
              >
                <MaterialIcon name="check_box_outline_blank" size={16} />
              </button>
              <button
                type="button"
                onClick={() => setShowRuler((r) => !r)}
                className={`w-8 h-8 rounded-full flex items-center justify-center ambient-shadow border cursor-pointer ${
                  showRuler
                    ? 'bg-primary-fixed text-primary border-primary/35'
                    : 'bg-surface-container-lowest text-on-surface border-outline-variant/30'
                }`}
                aria-label={t.rulerToggle}
              >
                <MaterialIcon name="straighten" size={16} />
              </button>
              <button
                type="button"
                onClick={() => setShowSideGuide((s) => !s)}
                className={`w-8 h-8 rounded-full flex items-center justify-center ambient-shadow border cursor-pointer ${
                  showSideGuide
                    ? 'bg-tertiary-fixed text-on-tertiary-fixed border-tertiary/35'
                    : 'bg-surface-container-lowest text-on-surface border-outline-variant/30'
                }`}
                aria-label={t.tagsToggle}
              >
                <MaterialIcon name="explore" size={16} />
              </button>
              <button
                type="button"
                onClick={() => setCameraInteraction((m) => (m === 'pan' ? 'orbit' : 'pan'))}
                className={`w-8 h-8 rounded-full flex items-center justify-center ambient-shadow border cursor-pointer ${
                  cameraInteraction === 'pan'
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-lowest text-on-surface border-outline-variant/30'
                }`}
                aria-label={t.cameraControlPan}
                title={t.cameraControlPan}
              >
                <MaterialIcon name="pan_tool" size={15} />
              </button>
              <button
                type="button"
                onClick={() => setAutoRotate((r) => !r)}
                className={`w-8 h-8 rounded-full flex items-center justify-center ambient-shadow border cursor-pointer ${
                  autoRotate
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-lowest text-on-surface border-outline-variant/30'
                }`}
                aria-label={t.rotate360}
              >
                <MaterialIcon name="360" size={17} />
              </button>
              {buildMode === 'layers' && (
                <button
                  type="button"
                  onClick={() => setIsolateLayer((i) => !i)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center ambient-shadow border cursor-pointer ${
                    isolateLayer
                      ? 'bg-secondary-fixed text-on-secondary-fixed border-secondary/30'
                      : 'bg-surface-container-lowest text-on-surface border-outline-variant/30'
                  }`}
                  aria-label={t.isolateLayer}
                >
                  <MaterialIcon name="layers" size={17} />
                </button>
              )}
            </div>
          </div>

          {/* Floating Measurement & Space Bounds Badges */}
          {(preferences.showAutoMeasurements || showRuler) && (
            <div className="hidden md:flex items-center gap-2 absolute top-2 left-6 z-10 pointer-events-none flex-wrap">
              <span className="px-3 py-1 rounded-full bg-mint-soft/95 border border-emerald-500/25 text-[11px] font-mono font-bold text-emerald-900 shadow-sm">
                {t.lotSpaceLabel}: {spaceMetrics.terrainWidth}×{spaceMetrics.terrainLength}
              </span>
              <span className="px-3 py-1 rounded-full bg-surface-container-lowest/95 border border-outline-variant/30 text-[11px] font-mono font-semibold text-on-surface shadow-sm">
                {t.houseSpaceLabel}: {spaceMetrics.houseWidth}×{spaceMetrics.houseLength}
                {buildMode === 'parts' && resolvedPartId === 'marking' && activePartStage === 3
                  ? ` • ${t.rulerHeight}: ${spaceMetrics.totalHeight}`
                  : ''}
              </span>
              <span className="px-3 py-1 rounded-full bg-primary-fixed/95 border border-primary/20 text-[11px] font-mono font-bold text-primary shadow-sm">
                {t.stackHeightLabel}: ↑ {phaseStackHeight} {stackBlockLabel}
              </span>
              {buildMode === 'parts' && (
                <span className="px-3 py-1 rounded-full bg-tertiary-fixed/95 border border-tertiary/25 text-[11px] font-mono font-bold text-on-tertiary-fixed shadow-sm">
                  {language === 'pt' ? currentPartStageObj?.titlePt : currentPartStageObj?.titleEn}
                </span>
              )}
            </div>
          )}

          {/* Side-Positioned Identification Tags & Beginner Comments (never overlapping 3D center) */}
          {showSideGuide && beginnerCallouts.length > 0 && (
            <aside className="absolute left-3 md:left-[84px] top-14 md:top-12 z-20 w-[216px] sm:w-[238px] max-h-[calc(100%-9rem)] overflow-y-auto no-scrollbar bg-surface-container-lowest/95 border border-outline-variant/30 rounded-2xl p-3 ambient-shadow-lg space-y-2.5">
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
                          triggerCamera('preset', tag.cameraPreset);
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
                      handleSelectPart(selectedCallout.targetPartId, 1, false);
                      triggerCamera('preset', selectedCallout.cameraPreset);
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

          {inspectedVoxel && (
            <div className="absolute top-14 md:top-2 right-3 md:right-6 z-20 bg-surface-container-lowest/95 border border-primary/25 rounded-2xl px-3.5 py-2 ambient-shadow flex items-center gap-2.5">
              <div
                className="w-4 h-4 rounded-sm shrink-0 border border-black/15"
                style={{ backgroundColor: getBlockDef(inspectedVoxel.blockId).colorHex }}
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-on-surface leading-tight truncate">
                  {inspectedVoxel.name}
                </p>
                <p className="text-[10px] font-mono text-on-surface-variant">
                  X:{inspectedVoxel.x} Y:{inspectedVoxel.y} Z:{inspectedVoxel.z}
                </p>
              </div>
              {activeMaterials.some((m) => m.blockId === inspectedVoxel.blockId) &&
                effectiveFocusedBlockId !== inspectedVoxel.blockId && (
                  <button
                    type="button"
                    onClick={() => setBlockSpotlightPref(inspectedVoxel.blockId)}
                    className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-400/40 text-[10px] font-bold hover:bg-amber-200 cursor-pointer shrink-0"
                  >
                    {language === 'pt' ? 'Destacar' : 'Spotlight'}
                  </button>
                )}
              <button
                type="button"
                onClick={() => setInspectedVoxel(null)}
                className="text-on-surface-variant hover:text-primary cursor-pointer"
                aria-label="Fechar inspeção"
              >
                <MaterialIcon name="close" size={16} />
              </button>
            </div>
          )}

          {/* Floating Active Block Spotlight Card (Desktop) */}
          {focusedBlockDef && focusedMatEntry ? (
            <div
              className={`hidden md:block absolute right-6 z-20 w-[268px] bg-surface-container-lowest/95 border-2 border-amber-400/70 rounded-2xl p-3.5 ambient-shadow-lg space-y-2.5 ${
                inspectedVoxel ? 'top-16' : 'top-2'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider">
                  <MaterialIcon name="star" filled size={12} />
                  <span>{t.activeBlockSpotlight}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold tabular-nums">
                  ×{focusedBlockStats?.totalCount ?? focusedMatEntry.count}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-xl shrink-0 border-2 border-amber-500 shadow-sm relative overflow-hidden"
                  style={{
                    backgroundColor: focusedBlockDef.colorHex,
                    boxShadow: `inset 0 0 0 3px ${focusedBlockDef.accentHex}`,
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold text-sm text-on-surface leading-tight truncate">
                    {language === 'pt' ? focusedBlockDef.namePt : focusedBlockDef.nameEn}
                  </p>
                  <p className="text-[10px] font-mono text-on-surface-variant truncate">
                    {focusedBlockDef.id}
                  </p>
                  <p className="text-[11px] font-bold text-primary mt-0.5">
                    ↑ {focusedBlockStats?.maxColumnStack ?? phaseStackHeight}{' '}
                    {(focusedBlockStats?.maxColumnStack ?? phaseStackHeight) === 1
                      ? language === 'pt'
                        ? 'bloco'
                        : 'block'
                      : tCommon.projects.blocks}{' '}
                    {t.spotlightPerColumn}
                    {focusedBlockStats && focusedBlockStats.columnsCount > 1
                      ? ` • ${focusedBlockStats.columnsCount} ${t.spotlightColumns}`
                      : ''}
                  </p>
                </div>
              </div>

              {activeMaterials.length > 1 && (
                <div className="pt-2 border-t border-outline-variant/25 flex flex-wrap gap-1">
                  {activeMaterials.map((m) => {
                    const def = getBlockDef(m.blockId);
                    const active = m.blockId === effectiveFocusedBlockId;
                    return (
                      <button
                        key={m.blockId}
                        type="button"
                        onClick={() => setBlockSpotlightPref(m.blockId)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                            : 'bg-surface-container-low text-on-surface hover:bg-surface-container border-outline-variant/25'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-xs border border-black/20 shrink-0"
                          style={{ backgroundColor: def.colorHex }}
                        />
                        <span className="truncate max-w-[92px]">
                          {language === 'pt' ? def.namePt : def.nameEn}
                        </span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setBlockSpotlightPref('ALL')}
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-surface-container-low text-on-surface-variant hover:text-primary border border-outline-variant/25 cursor-pointer"
                  >
                    {t.allBlocksChip}
                  </button>
                </div>
              )}
            </div>
          ) : (
            activeMaterials.length > 0 &&
            !(buildMode === 'parts' && resolvedPartId === 'marking') && (
              <div
                className={`hidden md:flex items-center gap-1.5 flex-wrap max-w-[300px] absolute right-6 z-20 bg-surface-container-lowest/95 border border-outline-variant/30 rounded-full px-3 py-1.5 ambient-shadow ${
                  inspectedVoxel ? 'top-16' : 'top-2'
                }`}
              >
                <MaterialIcon name="star" size={14} className="text-amber-600 shrink-0" />
                {activeMaterials.map((m) => {
                  const def = getBlockDef(m.blockId);
                  return (
                    <button
                      key={m.blockId}
                      type="button"
                      onClick={() => setBlockSpotlightPref(m.blockId)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-surface-container-low text-on-surface hover:bg-amber-100 hover:text-amber-900 border border-outline-variant/25 cursor-pointer transition-colors"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-xs border border-black/20 shrink-0"
                        style={{ backgroundColor: def.colorHex }}
                      />
                      <span className="truncate max-w-[96px]">
                        {language === 'pt' ? def.namePt : def.nameEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            )
          )}

          {preferences.showHoloGuides && (
            <div className="hidden md:flex items-center gap-2 absolute bottom-24 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/95 border border-primary/25 shadow-sm pointer-events-none z-10">
              <MaterialIcon name="auto_awesome" size={14} className="text-primary" />
              <span className="text-[11px] font-semibold text-primary whitespace-nowrap">
                {t.holoActive}
              </span>
            </div>
          )}

          {/* Desktop Bottom Playback Dock */}
          <div className="hidden md:flex items-center gap-2.5 absolute bottom-5 left-1/2 -translate-x-1/2 bg-surface-container-lowest/95 px-4 py-2.5 rounded-full ambient-shadow-lg border border-outline-variant/25 z-20">
            <button
              type="button"
              onClick={handleRestartProject}
              title={t.restartProjectTitle}
              aria-label={t.restartProjectTitle}
              className="inline-flex items-center gap-1 px-2.5 h-9 rounded-full bg-surface-container-low text-on-surface hover:bg-tertiary-fixed hover:text-on-tertiary-fixed text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <MaterialIcon name="restart_alt" size={18} />
              <span className="hidden lg:inline">{t.restartProject}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                buildMode === 'parts'
                  ? handleStepPartSubStageDelta(-1)
                  : handleSelectStep(activeProject.currentStepIndex - 1)
              }
              disabled={isPrevDisabled}
              className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container-low disabled:opacity-35 transition-colors cursor-pointer shrink-0"
              aria-label={t.prevStep}
            >
              <MaterialIcon name="skip_previous" size={20} />
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container active:scale-95 transition-all cursor-pointer shadow-sm shrink-0"
              aria-label={isPlaying ? 'Pausar guia' : 'Reproduzir etapas'}
            >
              <MaterialIcon name={isPlaying ? 'pause' : 'play_arrow'} filled size={22} />
            </button>

            <button
              type="button"
              onClick={() =>
                buildMode === 'parts'
                  ? handleStepPartSubStageDelta(1)
                  : handleSelectStep(activeProject.currentStepIndex + 1)
              }
              disabled={isNextDisabled}
              className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container-low disabled:opacity-35 transition-colors cursor-pointer shrink-0"
              aria-label={t.nextStep}
            >
              <MaterialIcon name="skip_next" size={20} />
            </button>

            <div className="h-5 w-px bg-outline-variant/40 mx-0.5 shrink-0" />

            <ProjectProgressScrubber
              value={currentScrubValue}
              max={maxScrubValue}
              progressPct={progressPct}
              onChange={handleScrubChange}
              ariaLabel={t.scrubProgressLabel}
              className="w-40 lg:w-48 shrink-0"
            />

            <button
              type="button"
              onClick={cycleSpeed}
              className="px-2.5 py-1 rounded-full bg-surface-container-low text-xs font-mono font-bold text-on-surface-variant hover:text-primary transition-colors cursor-pointer shrink-0"
            >
              {playSpeed.toFixed(1)}x
            </button>
          </div>
        </div>

        {/* Mobile Retractable Bottom Step / Part Sheet */}
        <div className="md:hidden bg-surface-container-lowest border-t border-outline-variant/25 rounded-t-[1.75rem] px-4 pt-2 pb-20 z-30 shadow-lg shrink-0">
          <button
            type="button"
            onClick={() => setMobileSheetExpanded((e) => !e)}
            className="w-full flex flex-col items-center py-1 cursor-pointer"
            aria-label="Expandir ou recolher painel da etapa"
          >
            <span className="w-10 h-1 rounded-full bg-outline-variant/60 mb-2" />
            <div className="w-full flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 text-left">
                <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-primary text-xs font-bold truncate">
                  {buildMode === 'parts'
                    ? `${
                        language === 'pt' ? currentPartGroup?.titlePt : currentPartGroup?.titleEn
                      }`
                    : `${activeProject.currentStepIndex}. ${
                        language === 'pt' ? currentStep?.titlePt : currentStep?.titleEn
                      }`}
                </span>
              </div>
              <span className="text-xs font-bold text-primary tabular-nums shrink-0">
                {progressPct}%
              </span>
            </div>
          </button>

          {mobileSheetExpanded && (
            <div className="mt-2 space-y-2.5">
              {/* Sub-projects + Começo / Meio / Fim Sub-stage Selector on Mobile */}
              {buildMode === 'parts' && (
                <>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                    {partGroups.map((grp) => {
                      const selected = grp.id === resolvedPartId;
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => handleSelectPart(grp.id, 1, true)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                            selected
                              ? 'bg-primary text-on-primary shadow-sm'
                              : grp.isFinishing
                                ? 'bg-tertiary-fixed/60 text-on-tertiary-fixed'
                                : 'bg-surface-container-low text-on-surface-variant'
                          }`}
                        >
                          <MaterialIcon name={grp.icon} size={14} />
                          <span>{language === 'pt' ? grp.titlePt : grp.titleEn}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Começo / Meio / Fim segmented bar */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-surface-container-low border border-outline-variant/25">
                    {([1, 2, 3] as PartStage[]).map((st) => {
                      const active = activePartStage === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setIsPlaying(false);
                            onChangeActivePartStage(st);
                          }}
                          className={`py-1.5 px-2 rounded-full text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-primary text-on-primary shadow-sm'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          {stageLabelShort(st)}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              <ProjectProgressScrubber
                value={currentScrubValue}
                max={maxScrubValue}
                progressPct={progressPct}
                onChange={handleScrubChange}
                ariaLabel={t.scrubProgressLabel}
                className="w-full"
              />

              {buildMode === 'parts' && resolvedPartId === 'marking' ? (
                <div className="flex items-center justify-between gap-2 bg-mint-soft/65 rounded-2xl px-3.5 py-2 border border-emerald-500/25">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      {language === 'pt' ? currentPartStageObj?.titlePt : currentPartStageObj?.titleEn}
                    </p>
                    <p className="text-xs font-bold text-on-surface truncate">
                      {t.lotSpaceLabel}: {spaceMetrics.terrainWidth}×{spaceMetrics.terrainLength} •{' '}
                      {t.houseSpaceLabel}: {spaceMetrics.houseWidth}×{spaceMetrics.houseLength}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold tabular-nums shrink-0">
                    ↑ {spaceMetrics.totalHeight} {tCommon.projects.blocks}
                  </span>
                </div>
              ) : (
                primaryMaterial &&
                primaryBlockDef && (
                  <div className="bg-amber-50/85 rounded-2xl px-3.5 py-2 border-2 border-amber-400/65 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-8 h-8 rounded-lg shrink-0 border-2 border-amber-500 voxel-cube"
                          style={{
                            backgroundColor: (focusedBlockDef ?? primaryBlockDef).colorHex,
                            boxShadow: `inset 0 0 0 2px ${(focusedBlockDef ?? primaryBlockDef).accentHex}`,
                          }}
                        />
                        <div className="min-w-0">
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-1">
                            <MaterialIcon name="star" filled size={11} />
                            <span>{t.activeBlockSpotlight}</span>
                          </p>
                          <p className="text-xs font-bold text-on-surface truncate">
                            {language === 'pt'
                              ? (focusedBlockDef ?? primaryBlockDef).namePt
                              : (focusedBlockDef ?? primaryBlockDef).nameEn}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="px-2 py-1 rounded-full bg-primary-fixed text-primary text-[11px] font-bold tabular-nums">
                          ↑ {focusedBlockStats?.maxColumnStack ?? phaseStackHeight}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-xs font-bold tabular-nums">
                          ×{focusedBlockStats?.totalCount ?? primaryMaterial.count}
                        </span>
                      </div>
                    </div>

                    {activeMaterials.length > 1 && (
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
                        {activeMaterials.map((m) => {
                          const def = getBlockDef(m.blockId);
                          const active = m.blockId === effectiveFocusedBlockId;
                          return (
                            <button
                              key={m.blockId}
                              type="button"
                              onClick={() => setBlockSpotlightPref(m.blockId)}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 cursor-pointer ${
                                active
                                  ? 'bg-amber-500 text-white border-amber-600'
                                  : 'bg-white/90 text-on-surface border-outline-variant/30'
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
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 cursor-pointer ${
                            effectiveFocusedBlockId === null
                              ? 'bg-primary text-on-primary border-primary'
                              : 'bg-white/90 text-on-surface-variant border-outline-variant/30'
                          }`}
                        >
                          {t.allBlocksChip}
                        </button>
                      </div>
                    )}
                  </div>
                )
              )}

              <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-full bg-surface-container-low border border-outline-variant/20">
                <div className="flex items-center gap-2 min-w-0">
                  <MaterialIcon name="check_box_outline_blank" size={16} className="text-primary shrink-0" />
                  <span className="text-xs font-bold text-on-surface truncate">
                    {t.nextStepGhost} ({t.nextStepGhostDesc})
                  </span>
                </div>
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

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRestartProject}
                  title={t.restartProjectTitle}
                  aria-label={t.restartProjectTitle}
                  className="w-11 h-11 shrink-0 rounded-full bg-tertiary-fixed/75 text-on-tertiary-fixed flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                >
                  <MaterialIcon name="restart_alt" size={20} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    buildMode === 'parts'
                      ? handleStepPartSubStageDelta(-1)
                      : handleSelectStep(activeProject.currentStepIndex - 1)
                  }
                  disabled={isPrevDisabled}
                  className="flex-1 flex items-center justify-center gap-1.5 h-11 rounded-full bg-surface-container-low text-on-surface font-bold text-sm disabled:opacity-40 active:scale-95 transition-all cursor-pointer"
                >
                  <MaterialIcon name="arrow_back" size={18} />
                  <span>{t.prevStep}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    buildMode === 'parts'
                      ? handleStepPartSubStageDelta(1)
                      : handleSelectStep(activeProject.currentStepIndex + 1)
                  }
                  disabled={isNextDisabled}
                  className="flex-1 flex items-center justify-center gap-1.5 h-11 rounded-full bg-primary text-on-primary font-bold text-sm disabled:opacity-50 active:scale-95 transition-all cursor-pointer shadow-sm"
                >
                  <span>{t.nextStep}</span>
                  <MaterialIcon name="arrow_forward" size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Desktop Right Inspector Drawer */}
      <aside className="hidden md:flex flex-col w-[360px] shrink-0 h-screen bg-surface-container-lowest border-l border-outline-variant/25 z-30 overflow-y-auto no-scrollbar">
        <div className="p-5 space-y-5">
          {/* Build Mode Segmented Control inside Drawer */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
              {t.buildModeLabel}
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-surface-container-low border border-outline-variant/25">
              <button
                type="button"
                onClick={() => onChangeBuildMode('layers')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  buildMode === 'layers'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <MaterialIcon name="layers" size={15} />
                <span>{t.modeLayers}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeBuildMode('parts')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  buildMode === 'parts'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <MaterialIcon name="view_quilt" size={15} />
                <span>{t.modePartsShort}</span>
              </button>
            </div>
          </div>

          {buildMode === 'parts' ? (
            <>
              {/* Sub-projects List (Chão, Parede Norte, Sul, Leste, Oeste, Telhado -> Finalização) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="font-display font-bold text-base text-on-surface">
                    {t.partsTitle}
                  </h2>
                  <span className="text-xs font-bold text-primary bg-primary-fixed/60 px-2.5 py-0.5 rounded-full">
                    {activePartIndex + 1}/{partGroups.length}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mb-3">{t.partsHint}</p>

                {/* Isolate sub-project vs Full model assembly */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-secondary-fixed/35 border border-secondary/20 mb-3">
                  <button
                    type="button"
                    onClick={() => onChangeIsolatePart(true)}
                    className={`py-1.5 px-2 rounded-full text-[11px] font-bold transition-all cursor-pointer truncate ${
                      isolatePart
                        ? 'bg-secondary text-on-secondary shadow-sm'
                        : 'text-on-secondary-fixed hover:bg-white/60'
                    }`}
                  >
                    {t.viewIsolatedPart}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeIsolatePart(false)}
                    className={`py-1.5 px-2 rounded-full text-[11px] font-bold transition-all cursor-pointer truncate ${
                      !isolatePart
                        ? 'bg-secondary text-on-secondary shadow-sm'
                        : 'text-on-secondary-fixed hover:bg-white/60'
                    }`}
                  >
                    {t.viewFullBuildProgress}
                  </button>
                </div>

                <div className="space-y-1.5 max-h-[230px] overflow-y-auto pr-1">
                  {partGroups.map((grp, idx) => {
                    const isCurrent = grp.id === resolvedPartId;
                    const isPrior = idx < activePartIndex;
                    const showFinishingDivider =
                      grp.isFinishing && (idx === 0 || !partGroups[idx - 1]?.isFinishing);

                    return (
                      <React.Fragment key={grp.id}>
                        {showFinishingDivider && (
                          <div className="flex items-center gap-2 pt-2 pb-1">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-on-tertiary-fixed-variant bg-tertiary-fixed/80 px-2.5 py-0.5 rounded-full">
                              {t.finishingBadge}
                            </span>
                            <div className="h-px flex-1 bg-outline-variant/30" />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleSelectPart(grp.id, 1, true)}
                          className={`w-full flex items-center gap-2.5 p-2.5 rounded-2xl text-left transition-all cursor-pointer border ${
                            isCurrent
                              ? 'bg-primary-fixed/60 border-primary/35 shadow-sm'
                              : isPrior
                                ? 'bg-mint-soft/45 border-transparent hover:bg-mint-soft/75'
                                : 'bg-surface-container-low/70 border-transparent hover:bg-surface-container'
                          }`}
                        >
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                              isCurrent
                                ? 'bg-primary text-on-primary'
                                : isPrior
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-surface-container-highest text-on-surface-variant'
                            }`}
                          >
                            {isPrior ? (
                              <MaterialIcon name="check" size={15} />
                            ) : (
                              <MaterialIcon name={grp.icon} size={15} />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-on-surface truncate">
                                {language === 'pt' ? grp.titlePt : grp.titleEn}
                              </span>
                              <span className="text-[11px] font-bold text-primary bg-surface-container-lowest px-2 py-0.5 rounded-full tabular-nums shrink-0">
                                {grp.voxelCount}
                              </span>
                            </div>
                          </div>
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              {/* Sub-stages inside the Selected Part: Começo -> Meio -> Fim (Ver pronto) */}
              {currentPartGroup && (
                <div className="pt-4 border-t border-outline-variant/25 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-sm text-on-surface">
                      {t.subStagesLabel}
                    </h3>
                    {activePartStage < 3 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          onChangeActivePartStage(3);
                        }}
                        className="text-[11px] font-bold text-primary bg-primary-fixed/75 hover:bg-primary hover:text-on-primary px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                      >
                        {t.seeReadyBtn} ✓
                      </button>
                    )}
                  </div>

                  {/* 3 Sub-stage cards: Começo, Meio, Fim */}
                  <div className="space-y-1.5">
                    {currentPartGroup.stages.map((st) => {
                      const isStageCurrent = st.stage === activePartStage;
                      const isStageDone = st.stage < activePartStage;
                      return (
                        <button
                          key={st.stage}
                          type="button"
                          onClick={() => {
                            setIsPlaying(false);
                            onChangeActivePartStage(st.stage);
                          }}
                          className={`w-full flex items-start gap-2.5 p-2.5 rounded-2xl text-left transition-all cursor-pointer border ${
                            isStageCurrent
                              ? 'bg-primary-fixed/55 border-primary/35 shadow-sm'
                              : isStageDone
                                ? 'bg-mint-soft/45 border-transparent hover:bg-mint-soft/75'
                                : 'bg-surface-container-low/70 border-transparent hover:bg-surface-container'
                          }`}
                        >
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold ${
                              isStageCurrent
                                ? 'bg-primary text-on-primary'
                                : isStageDone
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-surface-container-highest text-on-surface-variant'
                            }`}
                          >
                            {isStageDone ? <MaterialIcon name="check" size={13} /> : st.stage}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-on-surface truncate">
                                {language === 'pt' ? st.titlePt : st.titleEn}
                              </span>
                              <span className="text-[10px] font-bold text-on-surface-variant tabular-nums shrink-0">
                                +{st.voxelCount}
                              </span>
                            </div>
                            <p className="text-[11px] text-on-surface-variant mt-0.5 line-clamp-2">
                              {language === 'pt' ? st.descPt : st.descEn}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Current Stage Materials OR Space Marking Metrics */}
              {resolvedPartId === 'marking' ? (
                <div className="pt-4 border-t border-outline-variant/25 space-y-2.5">
                  <h3 className="font-display font-bold text-sm text-on-surface">
                    {t.spaceBoundsTitle}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 rounded-2xl bg-mint-soft/65 border border-emerald-500/20">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-900 block">
                        {t.lotSpaceLabel}
                      </span>
                      <span className="text-sm font-mono font-bold text-on-surface">
                        {spaceMetrics.terrainWidth} × {spaceMetrics.terrainLength}
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl bg-primary-fixed/60 border border-primary/20">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary block">
                        {t.houseSpaceLabel}
                      </span>
                      <span className="text-sm font-mono font-bold text-on-surface">
                        {spaceMetrics.houseWidth} × {spaceMetrics.houseLength}
                      </span>
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-tertiary-fixed/60 border border-tertiary/25 flex items-center justify-between">
                    <span className="text-xs font-bold text-on-tertiary-fixed">
                      {t.rulerHeight}
                    </span>
                    <span className="text-xs font-mono font-bold text-on-tertiary-fixed">
                      {spaceMetrics.totalHeight} {tCommon.projects.blocks}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="pt-4 border-t border-outline-variant/25">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display font-bold text-sm text-on-surface">
                      {t.stageMaterials}
                    </h3>
                    <span className="text-xs font-semibold text-on-surface-variant">
                      {activeMaterials.length} {t.typesLabel}
                    </span>
                  </div>

                  <div className="mb-2.5 px-3 py-2 rounded-2xl bg-primary-fixed/55 border border-primary/20 flex items-center justify-between">
                    <span className="text-xs font-bold text-primary">{t.stackHeightLabel}</span>
                    <span className="text-xs font-mono font-bold text-primary tabular-nums">
                      ↑ {phaseStackHeight} {stackBlockLabel}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {activeMaterials.map((m) => {
                      const def = getBlockDef(m.blockId);
                      const isFocused = effectiveFocusedBlockId === m.blockId;
                      return (
                        <button
                          key={m.blockId}
                          type="button"
                          onClick={() =>
                            setBlockSpotlightPref(isFocused && activeMaterials.length > 1 ? 'ALL' : m.blockId)
                          }
                          className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl text-left transition-all cursor-pointer border-2 ${
                            isFocused
                              ? 'bg-amber-50/90 border-amber-400 shadow-sm'
                              : 'bg-surface-container-low border-transparent hover:border-outline-variant/40'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className="w-8 h-8 rounded-xl shrink-0 border border-black/15 voxel-cube"
                              style={{ backgroundColor: def.colorHex }}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="text-xs font-bold text-on-surface truncate">
                                  {language === 'pt' ? def.namePt : def.nameEn}
                                </p>
                                {isFocused && (
                                  <MaterialIcon name="star" filled size={13} className="text-amber-600 shrink-0" />
                                )}
                              </div>
                              <p className="text-[10px] font-mono text-on-surface-variant truncate">
                                {def.id}
                              </p>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-xs font-bold tabular-nums shrink-0">
                            ×{m.count}
                          </span>
                        </button>
                      );
                    })}
                    {activeMaterials.length > 1 && (
                      <p className="text-[10px] text-on-surface-variant text-center pt-0.5">
                        {t.spotlightSwitchHint}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Steps Checklist (Layers Mode) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h2 className="font-display font-bold text-base text-on-surface">
                    {t.stepsTitle}
                  </h2>
                  <span className="text-xs font-bold text-primary bg-primary-fixed/60 px-2.5 py-0.5 rounded-full">
                    {activeProject.currentStepIndex}/{totalSteps}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mb-3.5">{t.stepsHint}</p>

                <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                  {activeProject.steps.map((step) => {
                    const isDone = step.index < activeProject.currentStepIndex;
                    const isCurrent = step.index === activeProject.currentStepIndex;
                    return (
                      <button
                        key={step.index}
                        type="button"
                        onClick={() => handleSelectStep(step.index)}
                        className={`w-full flex items-start gap-3 p-3 rounded-2xl text-left transition-all cursor-pointer border ${
                          isCurrent
                            ? 'bg-primary-fixed/55 border-primary/35 shadow-sm'
                            : isDone
                              ? 'bg-mint-soft/45 border-transparent hover:bg-mint-soft/75'
                              : 'bg-surface-container-low/70 border-transparent hover:bg-surface-container'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold ${
                            isCurrent
                              ? 'bg-primary text-on-primary'
                              : isDone
                                ? 'bg-emerald-600 text-white'
                                : 'bg-surface-container-highest text-on-surface-variant'
                          }`}
                        >
                          {isDone ? <MaterialIcon name="check" size={14} /> : step.index}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-on-surface truncate">
                              {language === 'pt' ? step.titlePt : step.titleEn}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary text-on-primary shrink-0">
                                {t.currentBadge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-on-surface-variant mt-0.5 line-clamp-2">
                            {language === 'pt' ? step.instructionPt : step.instructionEn}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Current Step Materials */}
              <div className="pt-4 border-t border-outline-variant/25">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display font-bold text-sm text-on-surface">
                    {t.stepMaterials}
                  </h3>
                  <span className="text-xs font-semibold text-on-surface-variant">
                    {activeMaterials.length} {t.typesLabel}
                  </span>
                </div>

                <div className="space-y-2">
                  {activeMaterials.map((m) => {
                    const def = getBlockDef(m.blockId);
                    const isFocused = effectiveFocusedBlockId === m.blockId;
                    return (
                      <button
                        key={m.blockId}
                        type="button"
                        onClick={() =>
                          setBlockSpotlightPref(isFocused && activeMaterials.length > 1 ? 'ALL' : m.blockId)
                        }
                        className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl text-left transition-all cursor-pointer border-2 ${
                          isFocused
                            ? 'bg-amber-50/90 border-amber-400 shadow-sm'
                            : 'bg-surface-container-low border-transparent hover:border-outline-variant/40'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-8 h-8 rounded-xl shrink-0 border border-black/15 voxel-cube"
                            style={{ backgroundColor: def.colorHex }}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-xs font-bold text-on-surface truncate">
                                {language === 'pt' ? def.namePt : def.nameEn}
                              </p>
                              {isFocused && (
                                <MaterialIcon name="star" filled size={13} className="text-amber-600 shrink-0" />
                              )}
                            </div>
                            <p className="text-[10px] font-mono text-on-surface-variant truncate">
                              {def.id}
                            </p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-xs font-bold tabular-nums shrink-0">
                          ×{m.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Layer Slider */}
              <div className="pt-4 border-t border-outline-variant/25">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-display font-bold text-sm text-on-surface">
                    {t.layerAxisY}
                  </span>
                  <span className="text-xs font-bold text-primary tabular-nums">
                    ↑ {phaseStackHeight} {stackBlockLabel}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={activeProject.totalLayers}
                  value={activeProject.currentLayer}
                  onChange={(e) => handleLayerChange(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>
            </>
          )}

          {/* Next Step (Hollow Squares) + Roof toggle + Materials link */}
          <div className="pt-3 border-t border-outline-variant/25 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-on-surface">{t.nextStepGhost}</p>
                <p className="text-[11px] text-on-surface-variant truncate">
                  {t.nextStepGhostDesc}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.showHoloGuides}
                onClick={onToggleHoloGuides}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                  preferences.showHoloGuides ? 'bg-primary' : 'bg-surface-container-highest'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    preferences.showHoloGuides ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={hideRoof}
                  onChange={(e) => setHideRoof(e.target.checked)}
                  className="rounded accent-primary w-4 h-4 cursor-pointer"
                />
                <span>{t.hideRoof}</span>
              </label>
              <button
                type="button"
                onClick={() => onNavigate('materials')}
                className="text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                {tCommon.nav.materials} →
              </button>
            </div>
          </div>

          {/* Camera Angle & Compass Presets */}
          <div className="pt-4 border-t border-outline-variant/25 space-y-2.5">
            <h3 className="font-display font-bold text-sm text-on-surface">{t.cameraAngle}</h3>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'isometric', label: t.iso },
                  { id: 'front', label: t.front },
                  { id: 'top', label: t.top },
                  { id: 'bottom', label: t.bottom },
                ] as const
              ).map((preset) => {
                const active = cameraPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => triggerCamera('preset', preset.id)}
                    className={`py-2 px-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'north', label: t.north },
                  { id: 'south', label: t.south },
                  { id: 'east', label: t.east },
                  { id: 'west', label: t.west },
                ] as const
              ).map((dir) => {
                const active = cameraPreset === dir.id;
                return (
                  <button
                    key={dir.id}
                    type="button"
                    onClick={() => triggerCamera('preset', dir.id)}
                    className={`py-1.5 px-2 rounded-full text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-primary-fixed text-primary border border-primary/30'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {dir.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <MobileBottomNav activeScreen="workspace" onNavigate={onNavigate} language={language} />
    </div>
  );
};
