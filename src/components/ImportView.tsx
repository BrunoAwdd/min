import React, { useRef, useState } from 'react';
import { Language, ScreenId, UserProfile, VoxelProject } from '../types/app';
import { UI_COPY } from '../data/i18n';
import { getBlockDef } from '../data/voxelBlueprints';
import {
  createProjectFromPreview,
  ParsedSchematicPreview,
  parseUploadedSchematicFile,
  previewFromExistingProject,
} from '../utils/schematicParser';
import { MaterialIcon } from './MaterialIcon';
import { StudioSidebar } from './StudioSidebar';
import { VoxelViewport3D } from './VoxelViewport3D';

interface ImportViewProps {
  projects: VoxelProject[];
  activeProject: VoxelProject;
  onImportProject: (newProject: VoxelProject) => void;
  onNavigate: (screen: ScreenId) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  user: UserProfile;
}

export const ImportView: React.FC<ImportViewProps> = ({
  projects,
  activeProject,
  onImportProject,
  onNavigate,
  language,
  onChangeLanguage,
  user,
}) => {
  const t = UI_COPY[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [showFormatGuide, setShowFormatGuide] = useState(false);
  const [preview, setPreview] = useState<ParsedSchematicPreview>(() =>
    previewFromExistingProject(projects[0])
  );

  const handleFile = async (file: File) => {
    setParsing(true);
    try {
      const parsed = await parseUploadedSchematicFile(file);
      setPreview(parsed);
    } finally {
      setParsing(false);
    }
  };

  const handleGenerate = () => {
    const newProject = createProjectFromPreview(preview);
    onImportProject(newProject);
  };

  return (
    <div className="flex min-h-screen w-full bg-surface text-on-surface">
      <StudioSidebar
        activeScreen="import"
        onNavigate={onNavigate}
        language={language}
        onChangeLanguage={onChangeLanguage}
        user={user}
        activeProject={activeProject}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Task-Focused Top Header (no BottomNavBar on Import screen per Stitch spec) */}
        <header className="md:hidden sticky top-0 z-40 bg-surface-container-lowest shadow-sm px-4 py-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            aria-label="Voltar"
            className="w-11 h-11 rounded-full flex items-center justify-center text-primary hover:bg-surface-container-low active:scale-95 transition-all cursor-pointer"
          >
            <MaterialIcon name="arrow_back" size={22} />
          </button>
          <h1 className="font-display text-lg font-bold text-on-surface tracking-tight">
            {language === 'pt' ? 'Importar Projeto' : 'Import Project'}
          </h1>
          <button
            type="button"
            onClick={() => setShowFormatGuide((prev) => !prev)}
            aria-label={t.importView.formatGuide}
            className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
          >
            <MaterialIcon name="help" size={20} />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 xl:p-10 flex flex-col gap-6 lg:gap-8 max-w-7xl mx-auto w-full">
          {/* Desktop Top Header */}
          <header className="hidden md:flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-xs font-semibold">
                <MaterialIcon name="auto_awesome" size={16} />
                {t.importView.badge}
              </span>
              <h1 className="font-display text-3xl font-bold text-on-surface tracking-tight mt-1">
                {t.importView.title}
              </h1>
              <p className="text-base text-on-surface-variant">{t.importView.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => setShowFormatGuide((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-lowest text-on-surface-variant font-semibold text-sm border border-outline-variant/40 hover:bg-surface-container-low transition-colors cursor-pointer"
            >
              <MaterialIcon name="help_outline" size={18} />
              <span>{t.importView.formatGuide}</span>
            </button>
          </header>

          {showFormatGuide && (
            <div className="bg-primary-fixed/35 border border-primary/20 rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="font-semibold text-sm text-on-primary-fixed">
                  {language === 'pt'
                    ? 'Formatos compatíveis: .litematic, .schem, .schematic e .json'
                    : 'Supported formats: .litematic, .schem, .schematic, and .json'}
                </p>
                <p className="text-xs text-on-primary-fixed-variant">
                  {language === 'pt'
                    ? 'O leitor analisa a paleta de blocos e dimensões diretamente no seu navegador, sem enviar seus arquivos para fora nem exigir mods no jogo.'
                    : 'Our parser extracts block palettes and dimensions locally in your browser—no mods required.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFormatGuide(false)}
                className="p-1.5 rounded-full hover:bg-surface-container-lowest/60 text-on-primary-fixed cursor-pointer"
              >
                <MaterialIcon name="close" size={18} />
              </button>
            </div>
          )}

          {/* Two-Column Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start flex-1">
            {/* Central Dropzone Column */}
            <section className="lg:col-span-7 flex flex-col gap-6">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragEnter={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFile(file);
                }}
                className={`relative rounded-[2rem] border-2 border-dashed transition-all duration-200 p-8 sm:p-12 flex flex-col items-center justify-center text-center cursor-pointer group ${
                  dragging
                    ? 'border-primary bg-primary-fixed/50 scale-[1.01]'
                    : 'border-primary-container/50 bg-primary-fixed/25 hover:bg-primary-fixed/35'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".schematic,.schem,.litematic,.json"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(file);
                  }}
                />
                <div className="w-18 h-18 rounded-full bg-surface-container-lowest ambient-shadow flex items-center justify-center mb-5 group-hover:-translate-y-1 transition-transform">
                  <MaterialIcon
                    name={parsing ? 'hourglass_top' : 'cloud_upload'}
                    size={34}
                    className="text-primary"
                  />
                </div>
                <h2 className="font-display text-xl font-bold text-on-surface mb-2">
                  {t.importView.dropTitle}
                </h2>
                <p className="text-sm text-on-surface-variant max-w-md mb-5">
                  {t.importView.dropSubtitle}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
                  {['.litematic', '.schem', '.schematic', '.json'].map((ext) => (
                    <span
                      key={ext}
                      className="px-3.5 py-1 rounded-full bg-surface-container-lowest text-primary text-xs font-semibold border border-primary/15 shadow-sm"
                    >
                      {ext}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="inline-flex items-center gap-2 bg-primary text-on-primary font-semibold text-sm px-6 py-3 rounded-full hover:bg-primary-container active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  <MaterialIcon name="folder_open" size={20} />
                  <span>{t.importView.selectFile}</span>
                </button>
              </div>

              {/* Quick Sample Models */}
              <div className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/30 space-y-3">
                <p className="text-xs font-semibold text-on-surface-variant">
                  {t.importView.sampleModels}
                </p>
                <div className="flex flex-wrap gap-2">
                  {projects.map((proj) => {
                    const active = preview.fileName === proj.fileName;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => setPreview(previewFromExistingProject(proj))}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-primary text-on-primary shadow-sm'
                            : 'bg-surface-container-low text-on-surface hover:bg-primary-fixed/60'
                        }`}
                      >
                        {proj.fileName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 Bento Tips */}
              <div className="hidden sm:grid grid-cols-3 gap-4">
                <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 flex flex-col gap-2">
                  <div className="w-9 h-9 rounded-full bg-primary-fixed/60 text-primary flex items-center justify-center">
                    <MaterialIcon name="layers" size={20} />
                  </div>
                  <h3 className="font-semibold text-sm text-on-surface">{t.importView.tip1Title}</h3>
                  <p className="text-xs text-on-surface-variant">{t.importView.tip1Desc}</p>
                </div>
                <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 flex flex-col gap-2">
                  <div className="w-9 h-9 rounded-full bg-secondary-fixed/70 text-on-secondary-fixed-variant flex items-center justify-center">
                    <MaterialIcon name="palette" size={20} />
                  </div>
                  <h3 className="font-semibold text-sm text-on-surface">{t.importView.tip2Title}</h3>
                  <p className="text-xs text-on-surface-variant">{t.importView.tip2Desc}</p>
                </div>
                <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/30 flex flex-col gap-2">
                  <div className="w-9 h-9 rounded-full bg-tertiary-fixed/70 text-on-tertiary-fixed-variant flex items-center justify-center">
                    <MaterialIcon name="bolt" size={20} />
                  </div>
                  <h3 className="font-semibold text-sm text-on-surface">{t.importView.tip3Title}</h3>
                  <p className="text-xs text-on-surface-variant">{t.importView.tip3Desc}</p>
                </div>
              </div>
            </section>

            {/* Right Preview Panel */}
            <aside className="lg:col-span-5 bg-surface-container-lowest rounded-[2rem] ambient-shadow border border-outline-variant/30 p-6 flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                  {t.importView.previewHeader}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant text-xs font-semibold">
                  <MaterialIcon name="check_circle" size={15} />
                  {t.importView.readyBadge}
                </span>
              </div>

              {/* Live Mini 3D Preview */}
              <div className="relative h-52 rounded-2xl overflow-hidden bg-surface-container-low border border-outline-variant/25">
                <VoxelViewport3D
                  voxels={preview.voxels}
                  currentLayer={preview.totalLayers}
                  maxLayer={preview.totalLayers}
                  activeStepIndex={0}
                  isolateLayer={false}
                  hideRoof={false}
                  showHoloGuides={false}
                  autoRotate={true}
                  cameraPreset="isometric"
                  cameraActionTick={{ type: 'preset', seq: preview.voxels.length }}
                  language={language}
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3.5 py-2 rounded-full bg-surface-container-lowest/95 border border-outline-variant/25 shadow-sm pointer-events-none">
                  <span className="text-xs font-semibold text-on-surface truncate">
                    {preview.fileName}
                  </span>
                  <span className="text-xs font-bold text-primary shrink-0 tabular-nums">
                    {preview.dimensions.width}×{preview.dimensions.height}×
                    {preview.dimensions.length} {t.projects.blocks}
                  </span>
                </div>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-surface-container-low rounded-2xl p-3.5 flex flex-col gap-0.5">
                  <span className="text-xs text-on-surface-variant">{t.importView.dimensions}</span>
                  <span className="text-sm font-bold text-on-surface tabular-nums">
                    {preview.dimensions.width}×{preview.dimensions.height}×
                    {preview.dimensions.length}
                  </span>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-3.5 flex flex-col gap-0.5">
                  <span className="text-xs text-on-surface-variant">{t.importView.layers}</span>
                  <span className="text-sm font-bold text-on-surface tabular-nums">
                    {preview.totalLayers}
                  </span>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-3.5 flex flex-col gap-0.5">
                  <span className="text-xs text-on-surface-variant">{t.importView.total}</span>
                  <span className="text-sm font-bold text-on-surface tabular-nums">
                    {preview.totalBlocks.toLocaleString(language === 'pt' ? 'pt-BR' : 'en-US')}
                  </span>
                </div>
              </div>

              {/* Material Preview */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-on-surface">
                    {t.importView.materialsPreview}
                  </h3>
                  <span className="text-xs text-on-surface-variant tabular-nums">
                    {Math.min(5, preview.materials.length)} {t.importView.topMaterials}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {preview.materials.slice(0, 5).map((mat) => {
                    const def = getBlockDef(mat.blockId);
                    return (
                      <div
                        key={mat.blockId}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-lowest border border-primary/15 text-xs"
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-black/15 shrink-0"
                          style={{ backgroundColor: def.colorHex }}
                        />
                        <span className="text-on-surface font-medium">
                          {language === 'pt' ? def.namePt : def.nameEn}
                        </span>
                        <span className="font-bold text-primary tabular-nums">×{mat.count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary font-semibold text-sm py-3.5 px-6 rounded-full hover:bg-primary-container hover:-translate-y-0.5 active:scale-95 transition-all ambient-shadow cursor-pointer"
              >
                <span>{t.importView.generateBtn}</span>
              </button>

              <div className="flex items-center justify-center gap-1.5 text-on-surface-variant text-xs text-center">
                <MaterialIcon name="auto_stories" size={16} className="text-primary shrink-0" />
                <span>{t.importView.noModsNote}</span>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
};
