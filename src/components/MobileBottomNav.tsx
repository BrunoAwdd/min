import React from 'react';
import { Language, ScreenId } from '../types/app';
import { UI_COPY } from '../data/i18n';
import { MaterialIcon } from './MaterialIcon';

interface MobileBottomNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  language: Language;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeScreen,
  onNavigate,
  language,
}) => {
  const t = UI_COPY[language];

  const tabs: Array<{ id: ScreenId; icon: string; label: string }> = [
    {
      id: 'projects',
      icon: 'folder_special',
      label: language === 'pt' ? 'Projetos' : 'Projects',
    },
    { id: 'workspace', icon: 'view_in_ar', label: t.nav.workspace },
    { id: 'materials', icon: 'inventory_2', label: t.nav.materials },
    { id: 'settings', icon: 'settings', label: t.nav.settings },
  ];

  return (
    <nav
      aria-label="Navegação principal mobile"
      className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 py-1.5 rounded-t-2xl bg-surface-container-lowest border-t border-outline-variant/25 shadow-md"
    >
      {tabs.map((tab) => {
        const isActive = activeScreen === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center px-3.5 py-1.5 rounded-full active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
              isActive
                ? 'bg-primary-fixed text-on-primary-fixed font-bold'
                : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
            }`}
          >
            <MaterialIcon name={tab.icon} filled={isActive} size={22} />
            <span className="text-[10px] font-bold leading-tight mt-0.5">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
