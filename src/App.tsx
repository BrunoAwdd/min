/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppPreferences,
  BuildMode,
  BuildPartId,
  InventoryMode,
  Language,
  PartStage,
  ScreenId,
  UserProfile,
  VoxelProject,
} from './types/app';
import { INITIAL_PROJECTS } from './data/voxelBlueprints';
import { LandingPage } from './components/LandingPage';
import { AuthScreen } from './components/AuthScreen';
import { ProjectsView } from './components/ProjectsView';
import { ImportView } from './components/ImportView';
import { WorkspaceView } from './components/WorkspaceView';
import { FocusModeView } from './components/FocusModeView';
import { MaterialsView } from './components/MaterialsView';
import { SettingsView } from './components/SettingsView';

const STORAGE_KEYS = {
  projects: 'sba_projects_v1',
  prefs: 'sba_prefs_v1',
  user: 'sba_user_v1',
  auth: 'sba_auth_v1',
  activeProject: 'sba_active_project_v1',
};

const VALID_SCREENS: ScreenId[] = [
  'landing',
  'login',
  'register',
  'projects',
  'import',
  'workspace',
  'focus',
  'materials',
  'settings',
];

const DEFAULT_PREFERENCES: AppPreferences = {
  language: 'pt',
  showHoloGuides: true,
  showAutoMeasurements: true,
  defaultInventoryMode: 'creative',
};

const DEFAULT_USER: UserProfile = {
  name: 'Lucas Silva',
  handle: '@lucas.voxel',
  email: 'lucas@starbuilding.app',
  planLabelPt: 'Arquiteto Pro',
  planLabelEn: 'Pro Architect',
  avatarUrl:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCf1Zf4KewlMtFbwdEp9hmPWhnwz0cqP7-ewRNQF1U2WJVRY80rVgiFOQm7cfM6puxnXk6g0lOuh5BNGOsj0cdCJboOzPSVwaXKLlU9dK5faPbaImLHjr344ntw9CYr_GmyXKopIHwlZAuAQjxWP6GC-Aof-H0c8HvXsnahvgawEna8flFUndgsQS2qqEDHf8BVN5qdVi-W8FMz1n-74qVg42spnFD9fPKCHVEU1cs',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getScreenFromHash(): ScreenId {
  const raw = window.location.hash.replace('#', '').trim() as ScreenId;
  return VALID_SCREENS.includes(raw) ? raw : 'landing';
}

export default function App() {
  const [projects, setProjects] = useState<VoxelProject[]>(() => {
    const saved = loadFromStorage<VoxelProject[] | null>(STORAGE_KEYS.projects, null);
    if (Array.isArray(saved) && saved.length > 0 && saved[0]?.voxels?.length > 0) {
      return saved;
    }
    return INITIAL_PROJECTS;
  });

  const [preferences, setPreferences] = useState<AppPreferences>(() =>
    loadFromStorage<AppPreferences>(STORAGE_KEYS.prefs, DEFAULT_PREFERENCES)
  );

  const [user, setUser] = useState<UserProfile>(() =>
    loadFromStorage<UserProfile>(STORAGE_KEYS.user, DEFAULT_USER)
  );

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    loadFromStorage<boolean>(STORAGE_KEYS.auth, true)
  );

  const [activeProjectId, setActiveProjectId] = useState<string>(() =>
    loadFromStorage<string>(STORAGE_KEYS.activeProject, INITIAL_PROJECTS[0].id)
  );

  const [inventoryMode, setInventoryMode] = useState<InventoryMode>(
    () => preferences.defaultInventoryMode
  );

  const [buildMode, setBuildMode] = useState<BuildMode>('parts');
  const [activePart, setActivePart] = useState<BuildPartId>('marking');
  const [activePartStage, setActivePartStage] = useState<PartStage>(1);
  const [isolatePart, setIsolatePart] = useState<boolean>(true);

  const [screen, setScreen] = useState<ScreenId>(() => getScreenFromHash());

  // Persist state slices to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
    } catch {
      // Ignore quota errors on large custom schematics
    }
  }, [projects]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(preferences));
    } catch {
      // ignore
    }
  }, [preferences]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(isAuthenticated));
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.activeProject, JSON.stringify(activeProjectId));
    } catch {
      // ignore
    }
  }, [activeProjectId]);

  // Browser hash navigation sync
  useEffect(() => {
    const onHashChange = () => {
      setScreen(getScreenFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextScreen: ScreenId) => {
    setScreen(nextScreen);
    if (window.location.hash !== `#${nextScreen}`) {
      window.location.hash = `#${nextScreen}`;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const activeProject = useMemo(() => {
    return projects.find((p) => p.id === activeProjectId) ?? projects[0];
  }, [projects, activeProjectId]);

  const handleChangeLanguage = useCallback((lang: Language) => {
    setPreferences((prev) => ({ ...prev, language: lang }));
  }, []);

  const handleUpdatePreferences = useCallback((patch: Partial<AppPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
    if (patch.defaultInventoryMode) {
      setInventoryMode(patch.defaultInventoryMode);
    }
  }, []);

  const handleAuthSuccess = useCallback(
    (name?: string, email?: string) => {
      setUser((prev) => {
        const cleanName = name && name.trim() ? name.trim() : prev.name;
        const cleanEmail = email && email.trim() ? email.trim() : prev.email;
        const handleSlug = cleanName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '.')
          .replace(/^\.+|\.+$/g, '');
        return {
          ...prev,
          name: cleanName,
          email: cleanEmail,
          handle: `@${handleSlug || 'builder'}`,
        };
      });
      setIsAuthenticated(true);
      navigate('projects');
    },
    [navigate]
  );

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
    navigate('login');
  }, [navigate]);

  const handleSelectProject = useCallback(
    (projectId: string, targetScreen?: ScreenId) => {
      setActiveProjectId(projectId);
      if (targetScreen) {
        navigate(targetScreen);
      }
    },
    [navigate]
  );

  const handleToggleFavorite = useCallback((projectId: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, favorite: !p.favorite } : p))
    );
  }, []);

  const handleImportProject = useCallback(
    (newProject: VoxelProject) => {
      setProjects((prev) => [newProject, ...prev]);
      setActiveProjectId(newProject.id);
      navigate('workspace');
    },
    [navigate]
  );

  const handleUpdateProjectProgress = useCallback(
    (projectId: string, stepIndex: number, layer: number) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const totalSteps = Math.max(1, p.steps.length);
          const clampedStep = Math.max(1, Math.min(totalSteps, stepIndex));
          const clampedLayer = Math.max(1, Math.min(p.totalLayers, layer));
          const isCompleted = clampedStep >= totalSteps && clampedLayer >= p.totalLayers;
          return {
            ...p,
            currentStepIndex: clampedStep,
            currentLayer: clampedLayer,
            status: isCompleted ? 'completed' : 'in_progress',
            updatedAtLabelPt: 'Editado agora',
            updatedAtLabelEn: 'Edited just now',
          };
        })
      );
    },
    []
  );

  const handleUpdateCollectedCount = useCallback(
    (projectId: string, blockId: string, nextCount: number) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          return {
            ...p,
            materials: p.materials.map((m) =>
              m.blockId === blockId
                ? { ...m, collectedCount: Math.max(0, Math.min(m.totalCount, nextCount)) }
                : m
            ),
          };
        })
      );
    },
    []
  );

  const language = preferences.language;

  if (screen === 'landing') {
    return (
      <LandingPage
        language={language}
        onChangeLanguage={handleChangeLanguage}
        onNavigate={navigate}
        isAuthenticated={isAuthenticated}
      />
    );
  }

  if (screen === 'login' || screen === 'register') {
    return (
      <AuthScreen
        mode={screen}
        language={language}
        onSwitchMode={(mode) => navigate(mode)}
        onNavigate={navigate}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  if (screen === 'import') {
    return (
      <ImportView
        projects={projects}
        activeProject={activeProject}
        onImportProject={handleImportProject}
        onNavigate={navigate}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        user={user}
      />
    );
  }

  if (screen === 'workspace') {
    return (
      <WorkspaceView
        projects={projects}
        activeProject={activeProject}
        onSelectProject={(id) => handleSelectProject(id)}
        onUpdateProjectProgress={handleUpdateProjectProgress}
        buildMode={buildMode}
        onChangeBuildMode={setBuildMode}
        activePart={activePart}
        onChangeActivePart={setActivePart}
        activePartStage={activePartStage}
        onChangeActivePartStage={setActivePartStage}
        isolatePart={isolatePart}
        onChangeIsolatePart={setIsolatePart}
        onToggleHoloGuides={() =>
          handleUpdatePreferences({ showHoloGuides: !preferences.showHoloGuides })
        }
        onNavigate={navigate}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        preferences={preferences}
        user={user}
      />
    );
  }

  if (screen === 'focus') {
    return (
      <FocusModeView
        activeProject={activeProject}
        onUpdateProjectProgress={handleUpdateProjectProgress}
        buildMode={buildMode}
        onChangeBuildMode={setBuildMode}
        activePart={activePart}
        onChangeActivePart={setActivePart}
        activePartStage={activePartStage}
        onChangeActivePartStage={setActivePartStage}
        isolatePart={isolatePart}
        onChangeIsolatePart={setIsolatePart}
        onToggleHoloGuides={() =>
          handleUpdatePreferences({ showHoloGuides: !preferences.showHoloGuides })
        }
        onNavigate={navigate}
        language={language}
        preferences={preferences}
      />
    );
  }

  if (screen === 'materials') {
    return (
      <MaterialsView
        projects={projects}
        activeProject={activeProject}
        onSelectProject={(id) => handleSelectProject(id)}
        inventoryMode={inventoryMode}
        onChangeInventoryMode={setInventoryMode}
        onUpdateCollectedCount={handleUpdateCollectedCount}
        onNavigate={navigate}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        user={user}
      />
    );
  }

  if (screen === 'settings') {
    return (
      <SettingsView
        activeProject={activeProject}
        preferences={preferences}
        onUpdatePreferences={handleUpdatePreferences}
        onNavigate={navigate}
        onLogout={handleLogout}
        user={user}
      />
    );
  }

  return (
    <ProjectsView
      projects={projects}
      activeProjectId={activeProject.id}
      onSelectProject={handleSelectProject}
      onToggleFavorite={handleToggleFavorite}
      onNavigate={navigate}
      language={language}
      onChangeLanguage={handleChangeLanguage}
      user={user}
    />
  );
}
