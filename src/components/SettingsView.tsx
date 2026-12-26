import React, { useState } from 'react';
import {
  AppPreferences,
  InventoryMode,
  Language,
  ScreenId,
  UserProfile,
  VoxelProject,
} from '../types/app';
import { UI_COPY } from '../data/i18n';
import { MaterialIcon } from './MaterialIcon';
import { ResilientImage } from './ResilientImage';
import { StudioSidebar } from './StudioSidebar';
import { MobileBottomNav } from './MobileBottomNav';

interface SettingsViewProps {
  activeProject: VoxelProject;
  preferences: AppPreferences;
  onUpdatePreferences: (patch: Partial<AppPreferences>) => void;
  onNavigate: (screen: ScreenId) => void;
  onLogout: () => void;
  user: UserProfile;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  activeProject,
  preferences,
  onUpdatePreferences,
  onNavigate,
  onLogout,
  user,
}) => {
  const language = preferences.language;
  const t = UI_COPY[language].settings;
  const tMat = UI_COPY[language].materials;
  const [showToast, setShowToast] = useState(false);

  const notifyUpdate = (patch: Partial<AppPreferences>) => {
    onUpdatePreferences(patch);
    setShowToast(true);
    window.setTimeout(() => setShowToast(false), 1800);
  };

  return (
    <div className="min-h-screen w-full flex bg-surface text-on-surface">
      <StudioSidebar
        activeScreen="settings"
        onNavigate={onNavigate}
        language={language}
        onChangeLanguage={(lang) => notifyUpdate({ language: lang })}
        user={user}
        activeProject={activeProject}
      />

      <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-12">
        {/* Mobile Header */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 bg-surface/95 border-b border-outline-variant/25">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary-fixed text-primary flex items-center justify-center">
              <MaterialIcon name="settings" filled size={18} />
            </div>
            <h1 className="font-display font-bold text-base text-on-surface">{t.title}</h1>
          </div>
        </header>

        <main className="max-w-3xl w-full mx-auto px-4 md:px-8 pt-6 md:pt-10 space-y-5">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-on-surface">
              {t.title}
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">{t.subtitle}</p>
          </div>

          {/* Profile Header Card */}
          <section className="rounded-[1.75rem] bg-gradient-to-br from-primary-fixed/65 via-surface-container-lowest to-secondary-fixed/50 p-5 md:p-6 border border-outline-variant/25 ambient-shadow flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <ResilientImage
                src={user.avatarUrl}
                alt={user.name}
                fallbackIcon="person"
                className="w-16 h-16 rounded-full object-cover bg-primary-fixed shrink-0 border-2 border-white shadow-sm"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display font-extrabold text-lg text-on-surface truncate">
                    {user.name}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold">
                    {t.freeAccount}
                  </span>
                </div>
                <p className="text-xs font-medium text-on-surface-variant truncate">{user.email}</p>
                <p className="text-xs font-mono text-primary mt-0.5">{user.handle}</p>
              </div>
            </div>
          </section>

          {/* Language Card */}
          <section className="rounded-[1.5rem] bg-surface-container-lowest p-5 border border-outline-variant/25 ambient-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <MaterialIcon name="language" size={20} className="text-primary" />
                <h4 className="font-display font-bold text-base text-on-surface">
                  {t.languageTitle}
                </h4>
              </div>
              <p className="text-xs text-on-surface-variant mt-1">{t.languageDesc}</p>
            </div>

            <div className="inline-flex p-1 rounded-full bg-surface-container-low border border-outline-variant/25 self-start sm:self-center">
              {(
                [
                  { id: 'pt', label: 'PT-BR' },
                  { id: 'en', label: 'EN' },
                ] as Array<{ id: Language; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => notifyUpdate({ language: opt.id })}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    language === opt.id
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* 3D Visualization Preferences Card */}
          <section className="rounded-[1.5rem] bg-surface-container-lowest p-5 border border-outline-variant/25 ambient-shadow space-y-4">
            <div className="flex items-center gap-2">
              <MaterialIcon name="view_in_ar" size={20} className="text-primary" />
              <h4 className="font-display font-bold text-base text-on-surface">{t.vizTitle}</h4>
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <div>
                <p className="text-sm font-bold text-on-surface">{t.holoTitle}</p>
                <p className="text-xs text-on-surface-variant">{t.holoDesc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.showHoloGuides}
                onClick={() => notifyUpdate({ showHoloGuides: !preferences.showHoloGuides })}
                className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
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

            <div className="h-px bg-outline-variant/20" />

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-on-surface">{t.measureTitle}</p>
                <p className="text-xs text-on-surface-variant">{t.measureDesc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.showAutoMeasurements}
                onClick={() =>
                  notifyUpdate({ showAutoMeasurements: !preferences.showAutoMeasurements })
                }
                className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                  preferences.showAutoMeasurements ? 'bg-primary' : 'bg-surface-container-highest'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    preferences.showAutoMeasurements ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Default Inventory Mode Card */}
          <section className="rounded-[1.5rem] bg-mint-soft/45 p-5 border border-emerald-300/45 ambient-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <MaterialIcon name="inventory_2" size={20} className="text-on-mint-soft" />
                <h4 className="font-display font-bold text-base text-on-surface">
                  {t.defaultModeTitle}
                </h4>
              </div>
              <p className="text-xs text-on-surface-variant mt-1">{t.defaultModeDesc}</p>
            </div>

            <div className="inline-flex p-1 rounded-full bg-white/85 border border-outline-variant/25 self-start sm:self-center">
              {(
                [
                  { id: 'creative', label: tMat.creativeMode },
                  { id: 'survival', label: tMat.survivalMode },
                ] as Array<{ id: InventoryMode; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => notifyUpdate({ defaultInventoryMode: opt.id })}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    preferences.defaultInventoryMode === opt.id
                      ? opt.id === 'creative'
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-emerald-600 text-white shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* Account / Logout Card */}
          <section className="rounded-[1.5rem] bg-blush-pink/55 p-5 border border-secondary-fixed/70 flex items-center justify-between gap-4">
            <div>
              <h4 className="font-display font-bold text-base text-on-secondary-fixed">
                {t.accountTitle}
              </h4>
              <p className="text-xs text-on-secondary-fixed-variant mt-0.5">
                {language === 'pt'
                  ? 'Manual interativo local — seus projetos ficam salvos neste navegador.'
                  : 'Local interactive manual — your blueprints stay saved in this browser.'}
              </p>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-lowest text-error border border-error/25 text-xs font-bold hover:bg-error-container/40 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <MaterialIcon name="logout" size={16} />
              <span>{t.logout}</span>
            </button>
          </section>
        </main>
      </div>

      {showToast && (
        <div className="fixed bottom-24 md:bottom-6 right-6 z-50 px-4 py-2.5 rounded-full bg-plum-deep text-white text-xs font-bold ambient-shadow-lg flex items-center gap-2">
          <MaterialIcon name="check_circle" filled size={16} />
          <span>{t.updatedToast}</span>
        </div>
      )}

      <MobileBottomNav activeScreen="settings" onNavigate={onNavigate} language={language} />
    </div>
  );
};
