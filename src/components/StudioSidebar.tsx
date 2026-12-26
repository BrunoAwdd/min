import React from 'react';
import { Language, ScreenId, UserProfile, VoxelProject } from '../types/app';
import { UI_COPY } from '../data/i18n';
import { MaterialIcon } from './MaterialIcon';
import { ResilientImage } from './ResilientImage';

interface StudioSidebarProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  user: UserProfile;
  activeProject: VoxelProject;
  collapsible?: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const StudioSidebar: React.FC<StudioSidebarProps> = ({
  activeScreen,
  onNavigate,
  language,
  onChangeLanguage,
  user,
  activeProject,
  collapsible = false,
  collapsed = false,
  onToggleCollapse,
}) => {
  const t = UI_COPY[language];

  const navItems: Array<{ id: ScreenId; icon: string; label: string }> = [
    { id: 'projects', icon: 'folder_open', label: t.nav.projects },
    { id: 'import', icon: 'upload_file', label: t.nav.import },
    { id: 'workspace', icon: 'view_in_ar', label: t.nav.workspace },
    { id: 'materials', icon: 'inventory_2', label: t.nav.materials },
    { id: 'settings', icon: 'settings', label: t.nav.settings },
  ];

  return (
    <aside
      className={`hidden md:flex flex-col justify-between bg-surface-container-low rounded-r-[2rem] h-screen shrink-0 transition-all duration-300 z-30 border-r border-outline-variant/25 ${
        collapsed ? 'w-20 px-3 py-6' : 'w-64 px-4 py-6'
      }`}
    >
      <div className="flex flex-col gap-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-3 overflow-hidden text-left group cursor-pointer"
            title={t.brand}
          >
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0 shadow-sm group-hover:scale-95 transition-transform">
              <MaterialIcon name="deployed_code" filled />
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-display text-[17px] font-extrabold text-primary leading-tight truncate">
                  {t.brandShort}
                </span>
                <span className="text-xs font-semibold text-on-surface-variant truncate">
                  {t.studioSub}
                </span>
              </div>
            )}
          </button>

          {collapsible && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
              className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-primary transition-all shrink-0 cursor-pointer"
            >
              <MaterialIcon name={collapsed ? 'chevron_right' : 'chevron_left'} size={20} />
            </button>
          )}
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={() => onNavigate('import')}
          className={`flex items-center justify-center gap-2 w-full bg-primary text-on-primary rounded-full py-3 font-semibold text-sm hover:bg-primary-container active:scale-95 transition-all duration-200 ambient-shadow cursor-pointer whitespace-nowrap shrink-0 ${
            collapsed ? 'px-0' : 'px-4'
          }`}
          title={t.nav.newProject}
        >
          <MaterialIcon name="add" size={20} />
          {!collapsed && <span>{t.nav.newProject}</span>}
        </button>

        {/* Navigation Links */}
        <nav aria-label="Navegação principal" className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
                className={`flex items-center gap-3 rounded-full text-sm transition-all duration-200 active:scale-95 cursor-pointer whitespace-nowrap ${
                  collapsed ? 'justify-center px-0 py-3' : 'px-4 py-3'
                } ${
                  isActive
                    ? 'bg-primary-fixed/75 text-primary font-bold'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-semibold'
                }`}
              >
                <MaterialIcon name={item.icon} filled={isActive} size={21} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Area */}
      <div className="flex flex-col gap-3 pt-4">
        {!collapsed && activeScreen === 'materials' && (
          <div className="bg-surface-container-lowest rounded-2xl p-3.5 space-y-1.5 border border-outline-variant/30">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-on-surface-variant">
                {language === 'pt' ? 'Projeto ativo' : 'Active project'}
              </span>
              <span className="text-[11px] font-bold text-on-tertiary-fixed-variant">
                {t.projects.layer} {activeProject.currentLayer}/{activeProject.totalLayers}
              </span>
            </div>
            <p className="text-sm font-semibold text-on-surface truncate">{activeProject.title}</p>
          </div>
        )}

        {!collapsed && (
          <div className="flex items-center justify-between px-3 py-2 rounded-full bg-surface-container-lowest border border-outline-variant/40">
            <div className="flex items-center gap-2 text-on-surface-variant">
              <MaterialIcon name="language" size={18} />
              <span className="text-xs font-semibold">
                {language === 'pt' ? 'Idioma' : 'Language'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onChangeLanguage('pt')}
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  language === 'pt'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                PT-BR
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className={`flex items-center gap-3 py-2 rounded-full hover:bg-surface-container transition-colors cursor-pointer text-left ${
            collapsed ? 'justify-center px-0' : 'px-2'
          }`}
        >
          <ResilientImage
            src={user.avatarUrl}
            alt={user.name}
            fallbackIcon="person"
            className="w-9 h-9 rounded-full object-cover bg-primary-fixed shrink-0"
          />
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold text-on-surface truncate">{user.name}</span>
              <span className="text-xs text-on-surface-variant truncate">
                {language === 'pt' ? user.planLabelPt : user.planLabelEn}
              </span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
