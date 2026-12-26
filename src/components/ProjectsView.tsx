import React, { useMemo, useState } from 'react';
import { Language, ScreenId, UserProfile, VoxelProject } from '../types/app';
import { UI_COPY } from '../data/i18n';
import { MaterialIcon } from './MaterialIcon';
import { ResilientImage } from './ResilientImage';
import { StudioSidebar } from './StudioSidebar';
import { MobileBottomNav } from './MobileBottomNav';

interface ProjectsViewProps {
  projects: VoxelProject[];
  activeProjectId: string;
  onSelectProject: (projectId: string, targetScreen?: ScreenId) => void;
  onToggleFavorite: (projectId: string) => void;
  onNavigate: (screen: ScreenId) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  user: UserProfile;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  activeProjectId,
  onSelectProject,
  onToggleFavorite,
  onNavigate,
  language,
  onChangeLanguage,
  user,
}) => {
  const t = UI_COPY[language];
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'in_progress' | 'completed' | 'favorites'>('all');

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  const totalBlocksAll = useMemo(
    () => projects.reduce((sum, p) => sum + p.totalBlocks, 0),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.fileName.toLowerCase().includes(q);
      const matchesFilter =
        filter === 'all' ||
        (filter === 'in_progress' && p.status === 'in_progress') ||
        (filter === 'completed' && p.status === 'completed') ||
        (filter === 'favorites' && p.favorite);
      return matchesQuery && matchesFilter;
    });
  }, [projects, searchQuery, filter]);

  const computeProgressPct = (p: VoxelProject) => {
    if (p.status === 'completed') return 100;
    return Math.min(99, Math.max(10, Math.round((p.currentLayer / p.totalLayers) * 100)));
  };

  return (
    <div className="flex min-h-screen w-full bg-background text-on-background">
      <StudioSidebar
        activeScreen="projects"
        onNavigate={onNavigate}
        language={language}
        onChangeLanguage={onChangeLanguage}
        user={user}
        activeProject={activeProject}
      />

      {/* Mobile TopAppBar */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-8">
        <header className="md:hidden sticky top-0 z-40 bg-surface-container-lowest shadow-sm flex justify-between items-center w-full px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
              <MaterialIcon name="view_in_ar" filled size={20} />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-primary">
              {t.brand}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('import')}
            aria-label={t.nav.newProject}
            className="w-10 h-10 rounded-full flex items-center justify-center text-primary hover:bg-surface-container-low active:scale-95 transition-all cursor-pointer"
          >
            <MaterialIcon name="add" size={22} />
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8">
          <div className="max-w-7xl mx-auto flex flex-col gap-6 lg:gap-8">
            {/* Desktop Header */}
            <header className="hidden md:flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="flex flex-col gap-1.5">
                <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-semibold">
                  <MaterialIcon name="auto_awesome" filled size={15} />
                  {t.projects.studioBadge}
                </span>
                <h1 className="font-display text-3xl font-bold text-on-background tracking-tight">
                  {language === 'pt'
                    ? `Olá, ${user.name.split(' ')[0]}! Vamos construir hoje?`
                    : `Hi, ${user.name.split(' ')[0]}! Ready to build today?`}
                </h1>
                <p className="text-base text-on-surface-variant">{t.projects.subtitle}</p>
              </div>

              <div className="flex items-center gap-4 bg-surface-container-lowest px-5 py-3 rounded-full ambient-shadow border border-primary/10 shrink-0">
                <div className="flex items-center gap-2">
                  <MaterialIcon name="layers" size={18} className="text-primary" />
                  <span className="text-sm font-semibold text-on-surface tabular-nums">
                    {projects.length} {t.projects.activeProjects}
                  </span>
                </div>
                <div className="w-px h-4 bg-outline-variant/50" />
                <div className="flex items-center gap-1.5 text-on-surface-variant">
                  <MaterialIcon name="deployed_code" size={18} className="text-primary" />
                  <span className="text-sm tabular-nums">
                    {totalBlocksAll.toLocaleString(language === 'pt' ? 'pt-BR' : 'en-US')}{' '}
                    {t.projects.totalBlocks}
                  </span>
                </div>
              </div>
            </header>

            {/* Mobile Title + Language + Import */}
            <section className="flex md:hidden items-center justify-between gap-2">
              <div>
                <h1 className="font-display text-2xl font-bold text-on-surface tracking-tight">
                  {t.nav.projects}
                </h1>
                <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
                  {projects.length} {t.projects.savedCount}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeLanguage(language === 'pt' ? 'en' : 'pt')}
                  className="inline-flex items-center gap-1 bg-surface-container-lowest text-on-surface-variant px-3 py-2 rounded-full text-xs font-semibold ambient-shadow cursor-pointer"
                >
                  <MaterialIcon name="language" size={15} className="text-primary" />
                  <span>{language === 'pt' ? 'PT-BR' : 'EN'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('import')}
                  className="inline-flex items-center gap-1 bg-primary text-on-primary px-4 py-2 rounded-full text-xs font-semibold shadow-sm hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
                >
                  <span>{t.projects.importBtn}</span>
                </button>
              </div>
            </section>

            {/* Search & Filter Bar */}
            <section className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <MaterialIcon
                  name="search"
                  size={20}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.projects.searchPlaceholder}
                  className="w-full pl-11 pr-5 py-3 rounded-full bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all ambient-shadow"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {(
                  [
                    { id: 'all', label: t.projects.filters.all },
                    { id: 'in_progress', label: t.projects.filters.inProgress },
                    { id: 'completed', label: t.projects.filters.completed },
                    { id: 'favorites', label: t.projects.filters.favorites, icon: 'star' },
                  ] as const
                ).map((item) => {
                  const active = filter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFilter(item.id)}
                      className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container border border-outline-variant/30'
                      }`}
                    >
                      {'icon' in item && <MaterialIcon name={item.icon} filled={active} size={16} />}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Projects Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 lg:gap-6">
              {filteredProjects.map((project) => {
                const progress = computeProgressPct(project);
                const isCompleted = project.status === 'completed';

                return (
                  <article
                    key={project.id}
                    className="group bg-surface-container-lowest rounded-[1.75rem] p-5 ambient-shadow border border-primary/10 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <div className="flex flex-col gap-3.5">
                      {/* Thumbnail */}
                      <div className="relative w-full h-44 sm:h-48 rounded-2xl overflow-hidden bg-surface-container-low">
                        <ResilientImage
                          src={project.thumbnailUrl}
                          alt={project.title}
                          fallbackTitle={project.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-3 left-3 bg-surface-container-lowest/95 text-primary px-3 py-1 rounded-full text-xs font-semibold shadow-sm tabular-nums">
                          {t.projects.layer} {project.currentLayer}/{project.totalLayers}
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(project.id)}
                          aria-label={`Favoritar ${project.title}`}
                          className={`absolute top-3 right-3 w-9 h-9 rounded-full bg-surface-container-lowest/95 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shadow-sm ${
                            project.favorite ? 'text-tertiary' : 'text-on-surface-variant'
                          }`}
                        >
                          <MaterialIcon name="star" filled={project.favorite} size={20} />
                        </button>
                      </div>

                      {/* Title & Metadata (clean typographic separator, zero pill clutter) */}
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-display text-lg font-bold text-on-surface truncate">
                            {project.title}
                          </h2>
                          <span
                            className={`text-xs font-semibold shrink-0 ${
                              isCompleted ? 'text-primary' : 'text-tertiary'
                            }`}
                          >
                            {isCompleted ? t.projects.statusCompleted : t.projects.statusInProgress}
                          </span>
                        </div>
                        <p className="text-xs text-on-surface-variant tabular-nums">
                          {language === 'pt' ? project.updatedAtLabelPt : project.updatedAtLabelEn}{' '}
                          <span aria-hidden="true">·</span>{' '}
                          {project.totalBlocks.toLocaleString(language === 'pt' ? 'pt-BR' : 'en-US')}{' '}
                          {t.projects.blocks}
                        </p>
                      </div>

                      {/* Progress Bar */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-on-surface-variant">{t.projects.progress}</span>
                          <span className="text-primary font-bold tabular-nums">{progress}%</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isCompleted ? 'bg-tertiary-container' : 'bg-primary'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(project.id, 'workspace')}
                      className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-primary text-on-primary font-semibold text-sm hover:bg-primary-container active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                    >
                      <MaterialIcon name="view_in_ar" size={20} />
                      <span>{t.projects.open3D}</span>
                    </button>
                  </article>
                );
              })}

              {/* + New Project Dashed Card */}
              <button
                type="button"
                onClick={() => onNavigate('import')}
                className="group rounded-[1.75rem] p-6 border-2 border-dashed border-outline-variant hover:border-primary bg-surface-container-low/60 hover:bg-primary-fixed/25 flex flex-col items-center justify-center text-center gap-4 min-h-[280px] transition-all cursor-pointer"
              >
                <div className="w-16 h-16 rounded-full bg-surface-container-lowest ambient-shadow flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <MaterialIcon name="add" size={32} />
                </div>
                <div className="flex flex-col gap-1 max-w-xs">
                  <span className="font-display text-lg font-bold text-on-surface group-hover:text-primary transition-colors">
                    {t.projects.newCardTitle}
                  </span>
                  <span className="text-sm text-on-surface-variant">{t.projects.newCardDesc}</span>
                </div>
              </button>
            </section>
          </div>
        </main>
      </div>

      <MobileBottomNav activeScreen="projects" onNavigate={onNavigate} language={language} />
    </div>
  );
};
