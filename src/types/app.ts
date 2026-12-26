export type ScreenId =
  | 'landing'
  | 'login'
  | 'register'
  | 'projects'
  | 'import'
  | 'workspace'
  | 'focus'
  | 'materials'
  | 'settings';

export type Language = 'pt' | 'en';

export type InventoryMode = 'creative' | 'survival';

export type BuildMode = 'layers' | 'parts';

export type BuildPartId =
  | 'marking'
  | 'foundation'
  | 'south'
  | 'west'
  | 'east'
  | 'north'
  | 'roof'
  | 'exterior'
  | 'decorations';

export type CameraPreset =
  | 'isometric'
  | 'front'
  | 'top'
  | 'bottom'
  | 'north'
  | 'south'
  | 'east'
  | 'west';

export type MaterialCategory =
  | 'Madeira'
  | 'Pedra'
  | 'Concreto'
  | 'Vidro'
  | 'Iluminação'
  | 'Decoração';

export interface BlockDefinition {
  id: string; // e.g. 'minecraft:oak_planks'
  namePt: string;
  nameEn: string;
  category: MaterialCategory;
  colorHex: string;
  accentHex: string;
  roughness: number;
  metalness?: number;
  transparent?: boolean;
  opacity?: number;
  emissiveHex?: string;
  isRoof?: boolean;
}

export interface VoxelCell {
  x: number;
  y: number;
  z: number;
  blockId: string;
  stepIndex: number; // 1-based step index
  partId?: BuildPartId;
}

export type PartStage = 1 | 2 | 3;

export interface BuildPartStageGroup {
  stage: PartStage;
  titlePt: string;
  titleEn: string;
  descPt: string;
  descEn: string;
  voxelCount: number;
  materials: Array<{ blockId: string; count: number }>;
}

export interface BuildPartGroup {
  id: BuildPartId;
  titlePt: string;
  titleEn: string;
  descPt: string;
  descEn: string;
  icon: string;
  cameraPreset: CameraPreset;
  voxelCount: number;
  isFinishing?: boolean;
  materials: Array<{ blockId: string; count: number }>;
  stages: BuildPartStageGroup[];
}

export interface BuildCalloutTag {
  id: string;
  kind: 'front' | 'door' | 'window_left' | 'window_right' | 'back' | 'decor';
  targetPartId: BuildPartId;
  cameraPreset: CameraPreset;
  x: number;
  y: number;
  z: number;
  shortLabelPt: string;
  shortLabelEn: string;
  titlePt: string;
  titleEn: string;
  commentPt: string;
  commentEn: string;
  icon: string;
}

export interface ProjectSpaceMetrics {
  terrainMinX: number;
  terrainMaxX: number;
  terrainMinZ: number;
  terrainMaxZ: number;
  terrainWidth: number;
  terrainLength: number;
  houseMinX: number;
  houseMaxX: number;
  houseMinZ: number;
  houseMaxZ: number;
  houseWidth: number;
  houseLength: number;
  totalHeight: number;
}

export interface FocusedBlockStats {
  blockId: string;
  totalCount: number;
  columnsCount: number;
  maxColumnStack: number;
  minColumnStack: number;
}

export interface BuildStep {
  index: number;
  titlePt: string;
  titleEn: string;
  instructionPt: string;
  instructionEn: string;
  targetLayer: number; // 1-based Y layer
  materials: Array<{ blockId: string; count: number }>;
}

export interface ProjectMaterialSummary {
  blockId: string;
  totalCount: number;
  collectedCount: number;
}

export interface VoxelProject {
  id: string;
  title: string;
  subtitle?: string;
  fileName: string;
  fileSizeKb: number;
  thumbnailUrl: string;
  status: 'in_progress' | 'completed';
  favorite: boolean;
  updatedAtLabelPt: string;
  updatedAtLabelEn: string;
  dimensions: { width: number; height: number; length: number };
  totalBlocks: number;
  totalLayers: number;
  currentLayer: number;
  currentStepIndex: number;
  voxels: VoxelCell[];
  steps: BuildStep[];
  materials: ProjectMaterialSummary[];
}

export interface UserProfile {
  name: string;
  handle: string;
  email: string;
  planLabelPt: string;
  planLabelEn: string;
  avatarUrl: string;
}

export interface AppPreferences {
  language: Language;
  showHoloGuides: boolean;
  showAutoMeasurements: boolean;
  defaultInventoryMode: InventoryMode;
}
