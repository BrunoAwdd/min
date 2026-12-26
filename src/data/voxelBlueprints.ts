import {
  BlockDefinition,
  BuildStep,
  ProjectMaterialSummary,
  VoxelCell,
  VoxelProject,
} from '../types/app';

export const BLOCK_CATALOG: Record<string, BlockDefinition> = {
  'minecraft:oak_planks': {
    id: 'minecraft:oak_planks',
    namePt: 'Tábuas de Carvalho',
    nameEn: 'Oak Planks',
    category: 'Madeira',
    colorHex: '#cfa16c',
    accentHex: '#b3824c',
    roughness: 0.78,
  },
  'minecraft:oak_log': {
    id: 'minecraft:oak_log',
    namePt: 'Tronco de Carvalho',
    nameEn: 'Oak Log',
    category: 'Madeira',
    colorHex: '#7e5936',
    accentHex: '#5c3f24',
    roughness: 0.88,
  },
  'minecraft:cherry_planks': {
    id: 'minecraft:cherry_planks',
    namePt: 'Madeira de Cerejeira',
    nameEn: 'Cherry Planks',
    category: 'Madeira',
    colorHex: '#e6b2c2',
    accentHex: '#cf93a7',
    roughness: 0.72,
    isRoof: true,
  },
  'minecraft:cherry_leaves': {
    id: 'minecraft:cherry_leaves',
    namePt: 'Folhas de Cerejeira',
    nameEn: 'Cherry Leaves',
    category: 'Decoração',
    colorHex: '#f7b8dc',
    accentHex: '#e396c4',
    roughness: 0.9,
  },
  'minecraft:stone_bricks': {
    id: 'minecraft:stone_bricks',
    namePt: 'Tijolos de Pedra',
    nameEn: 'Stone Bricks',
    category: 'Pedra',
    colorHex: '#9396a2',
    accentHex: '#737682',
    roughness: 0.85,
  },
  'minecraft:cobblestone': {
    id: 'minecraft:cobblestone',
    namePt: 'Pedregulho',
    nameEn: 'Cobblestone',
    category: 'Pedra',
    colorHex: '#84868f',
    accentHex: '#63656e',
    roughness: 0.92,
  },
  'minecraft:smooth_stone': {
    id: 'minecraft:smooth_stone',
    namePt: 'Pedra Lisa',
    nameEn: 'Smooth Stone',
    category: 'Pedra',
    colorHex: '#b5b8c2',
    accentHex: '#9c9fa8',
    roughness: 0.65,
  },
  'minecraft:white_concrete': {
    id: 'minecraft:white_concrete',
    namePt: 'Concreto Branco',
    nameEn: 'White Concrete',
    category: 'Concreto',
    colorHex: '#f1eff6',
    accentHex: '#dcd8e6',
    roughness: 0.55,
  },
  'minecraft:purple_stained_glass': {
    id: 'minecraft:purple_stained_glass',
    namePt: 'Vidro Tingido de Roxo',
    nameEn: 'Purple Stained Glass',
    category: 'Vidro',
    colorHex: '#8e79d9',
    accentHex: '#b9a8f5',
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.58,
  },
  'minecraft:glass': {
    id: 'minecraft:glass',
    namePt: 'Vidro',
    nameEn: 'Glass',
    category: 'Vidro',
    colorHex: '#d9ecff',
    accentHex: '#ffffff',
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.45,
  },
  'minecraft:sea_lantern': {
    id: 'minecraft:sea_lantern',
    namePt: 'Lanterna do Mar',
    nameEn: 'Sea Lantern',
    category: 'Iluminação',
    colorHex: '#d7f7ee',
    accentHex: '#8ce3cf',
    roughness: 0.25,
    emissiveHex: '#94f0db',
  },
  'minecraft:lantern': {
    id: 'minecraft:lantern',
    namePt: 'Lanterna',
    nameEn: 'Lantern',
    category: 'Iluminação',
    colorHex: '#fbe193',
    accentHex: '#d99b26',
    roughness: 0.3,
    metalness: 0.35,
    emissiveHex: '#ffcf66',
  },
  'minecraft:oak_stairs': {
    id: 'minecraft:oak_stairs',
    namePt: 'Escada de Carvalho',
    nameEn: 'Oak Stairs',
    category: 'Decoração',
    colorHex: '#c2925d',
    accentHex: '#9c6e3b',
    roughness: 0.78,
  },
  'minecraft:purpur_block': {
    id: 'minecraft:purpur_block',
    namePt: 'Bloco de Púrpura',
    nameEn: 'Purpur Block',
    category: 'Pedra',
    colorHex: '#9c78bd',
    accentHex: '#7d5b9e',
    roughness: 0.68,
    isRoof: true,
  },
  'minecraft:water': {
    id: 'minecraft:water',
    namePt: 'Água Cristalina',
    nameEn: 'Crystal Water',
    category: 'Decoração',
    colorHex: '#78c9d4',
    accentHex: '#a2e1ea',
    roughness: 0.15,
    transparent: true,
    opacity: 0.68,
  },
  'minecraft:grass_block': {
    id: 'minecraft:grass_block',
    namePt: 'Bloco de Grama',
    nameEn: 'Grass Block',
    category: 'Decoração',
    colorHex: '#8cc793',
    accentHex: '#6ea875',
    roughness: 0.88,
  },
};

export function getBlockDef(blockId: string): BlockDefinition {
  const normalized = blockId.includes(':') ? blockId : `minecraft:${blockId}`;
  if (BLOCK_CATALOG[normalized]) return BLOCK_CATALOG[normalized];
  // Fallback deterministic pastel block definition for unknown NBT ids
  const cleanName = normalized.replace('minecraft:', '').replace(/_/g, ' ');
  const titled = cleanName.replace(/\b\w/g, (c) => c.toUpperCase());
  const lower = normalized.toLowerCase();
  const category = lower.includes('glass')
    ? 'Vidro'
    : lower.includes('wood') || lower.includes('plank') || lower.includes('log') || lower.includes('oak') || lower.includes('spruce') || lower.includes('birch')
      ? 'Madeira'
      : lower.includes('concrete') || lower.includes('terracotta')
        ? 'Concreto'
        : lower.includes('lantern') || lower.includes('torch') || lower.includes('glow')
          ? 'Iluminação'
          : lower.includes('stone') || lower.includes('brick') || lower.includes('cobble')
            ? 'Pedra'
            : 'Decoração';

  return {
    id: normalized,
    namePt: titled,
    nameEn: titled,
    category,
    colorHex: '#b8a9de',
    accentHex: '#9380c4',
    roughness: 0.75,
    transparent: category === 'Vidro',
    opacity: category === 'Vidro' ? 0.55 : 1,
    isRoof: lower.includes('roof') || lower.includes('slab') || lower.includes('purpur'),
  };
}

export function buildProjectSummariesFromVoxels(
  voxels: VoxelCell[],
  stepMeta: Array<{
    index: number;
    titlePt: string;
    titleEn: string;
    instructionPt: string;
    instructionEn: string;
  }>,
  collectedRatio = 0
): {
  dimensions: { width: number; height: number; length: number };
  totalBlocks: number;
  totalLayers: number;
  steps: BuildStep[];
  materials: ProjectMaterialSummary[];
} {
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity;

  const totalCounts = new Map<string, number>();
  const stepCounts = new Map<number, Map<string, number>>();
  const stepMaxLayer = new Map<number, number>();

  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;

    totalCounts.set(v.blockId, (totalCounts.get(v.blockId) ?? 0) + 1);
    if (!stepCounts.has(v.stepIndex)) stepCounts.set(v.stepIndex, new Map());
    const sm = stepCounts.get(v.stepIndex)!;
    sm.set(v.blockId, (sm.get(v.blockId) ?? 0) + 1);

    const layer1 = v.y - (minY === Infinity ? 0 : minY) + 1;
    stepMaxLayer.set(v.stepIndex, Math.max(stepMaxLayer.get(v.stepIndex) ?? 1, layer1));
  }

  // Normalize Y so minY === 1
  if (minY !== Infinity && minY !== 1) {
    const offset = 1 - minY;
    for (const v of voxels) {
      v.y += offset;
    }
    maxY += offset;
    minY = 1;
  }

  const width = voxels.length ? maxX - minX + 1 : 0;
  const height = voxels.length ? maxY - minY + 1 : 0;
  const length = voxels.length ? maxZ - minZ + 1 : 0;

  const steps: BuildStep[] = stepMeta.map((meta) => {
    const map = stepCounts.get(meta.index) ?? new Map<string, number>();
    const mats = Array.from(map.entries())
      .map(([blockId, count]) => ({ blockId, count }))
      .sort((a, b) => b.count - a.count);
    // Find max y for this step
    let targetLayer = 1;
    for (const v of voxels) {
      if (v.stepIndex === meta.index && v.y > targetLayer) targetLayer = v.y;
    }
    return {
      ...meta,
      targetLayer,
      materials: mats,
    };
  });

  const materials: ProjectMaterialSummary[] = Array.from(totalCounts.entries())
    .map(([blockId, totalCount]) => ({
      blockId,
      totalCount,
      collectedCount: Math.round(totalCount * collectedRatio),
    }))
    .sort((a, b) => b.totalCount - a.totalCount);

  return {
    dimensions: { width, height, length },
    totalBlocks: voxels.length,
    totalLayers: Math.max(1, height),
    steps,
    materials,
  };
}

// ============================================================
// PROCEDURAL 3D VOXEL BLUEPRINTS
// ============================================================

function generateCherryCottageVoxels(): VoxelCell[] {
  const map = new Map<string, VoxelCell>();
  const set = (x: number, y: number, z: number, blockId: string, stepIndex: number) => {
    map.set(`${x},${y},${z}`, { x, y, z, blockId, stepIndex });
  };

  // Layer 1: Grass surround + stone brick foundation (Step 1)
  for (let x = -5; x <= 5; x++) {
    for (let z = -4; z <= 4; z++) {
      const inHouse = x >= -3 && x <= 3 && z >= -3 && z <= 2;
      if (inHouse) {
        const isBorder = x === -3 || x === 3 || z === -3 || z === 2;
        set(x, 1, z, isBorder ? 'minecraft:stone_bricks' : 'minecraft:smooth_stone', 1);
      } else if (x === 0 && z > 2) {
        set(x, 1, z, 'minecraft:cobblestone', 1);
      } else if (Math.abs(x) <= 5 && Math.abs(z) <= 4) {
        set(x, 1, z, 'minecraft:grass_block', 1);
      }
    }
  }

  // Layer 2: Oak floor & porch steps (Step 2)
  for (let x = -3; x <= 3; x++) {
    for (let z = -3; z <= 2; z++) {
      const isBorder = x === -3 || x === 3 || z === -3 || z === 2;
      if (!isBorder) {
        set(x, 2, z, 'minecraft:oak_planks', 2);
      } else {
        set(x, 2, z, 'minecraft:stone_bricks', 1);
      }
    }
  }
  set(0, 2, 3, 'minecraft:oak_stairs', 2);

  // Structural corner pillars (Step 3)
  const corners = [
    [-3, -3],
    [3, -3],
    [-3, 2],
    [3, 2],
  ];
  for (const [cx, cz] of corners) {
    for (let y = 2; y <= 5; y++) {
      set(cx, y, cz, 'minecraft:oak_log', 3);
    }
  }

  // Walls & stained glass windows (Step 4, layers 3..5)
  for (let y = 3; y <= 5; y++) {
    for (let x = -3; x <= 3; x++) {
      for (let z = -3; z <= 2; z++) {
        const isCorner = (x === -3 || x === 3) && (z === -3 || z === 2);
        const isWall = x === -3 || x === 3 || z === -3 || z === 2;
        if (!isWall || isCorner) continue;

        // Front door opening at x=0, z=2, y=3..4
        if (z === 2 && x === 0 && (y === 3 || y === 4)) continue;
        // Windows on sides & front/back at y=4
        const isWindow =
          y === 4 &&
          ((z === 2 && Math.abs(x) === 2) ||
            (z === -3 && Math.abs(x) <= 1) ||
            ((x === -3 || x === 3) && (z === -1 || z === 0)));

        set(x, y, z, isWindow ? 'minecraft:purple_stained_glass' : 'minecraft:white_concrete', 4);
      }
    }
  }

  // Pitched Cherry & Purpur Roof (Step 5, layers 6..9)
  for (let r = 0; r <= 3; r++) {
    const y = 6 + r;
    const minX = -4 + r;
    const maxX = 4 - r;
    for (let z = -4; z <= 3; z++) {
      if (minX === maxX) {
        set(minX, y, z, 'minecraft:purpur_block', 5);
      } else {
        set(minX, y, z, r % 2 === 0 ? 'minecraft:cherry_planks' : 'minecraft:purpur_block', 5);
        set(maxX, y, z, r % 2 === 0 ? 'minecraft:cherry_planks' : 'minecraft:purpur_block', 5);
        // Gable fill
        if (z === -3 || z === 2) {
          for (let gx = minX + 1; gx < maxX; gx++) {
            set(gx, y, z, 'minecraft:oak_planks', 5);
          }
        }
      }
    }
  }

  // Details, lanterns & miniature sakura tree (Step 6)
  set(-1, 4, 3, 'minecraft:lantern', 6);
  set(1, 4, 3, 'minecraft:lantern', 6);
  set(0, 3, 0, 'minecraft:sea_lantern', 6);
  // Sakura tree at (-5, y, 2)
  for (let y = 2; y <= 4; y++) {
    set(-5, y, 2, 'minecraft:oak_log', 6);
  }
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      for (let dy = 4; dy <= 6; dy++) {
        if (dy === 6 && (Math.abs(dx) + Math.abs(dz) > 1)) continue;
        set(-5 + dx, dy, 2 + dz, 'minecraft:cherry_leaves', 6);
      }
    }
  }

  return Array.from(map.values());
}

function generateWizardTowerVoxels(): VoxelCell[] {
  const map = new Map<string, VoxelCell>();
  const set = (x: number, y: number, z: number, blockId: string, stepIndex: number) => {
    map.set(`${x},${y},${z}`, { x, y, z, blockId, stepIndex });
  };

  // Base platform (Step 1)
  for (let x = -4; x <= 4; x++) {
    for (let z = -4; z <= 4; z++) {
      if (x * x + z * z <= 18) {
        set(x, 1, z, (x + z) % 2 === 0 ? 'minecraft:stone_bricks' : 'minecraft:cobblestone', 1);
      }
    }
  }

  // Inner floor (Step 2)
  for (let x = -2; x <= 2; x++) {
    for (let z = -2; z <= 2; z++) {
      set(x, 2, z, 'minecraft:oak_planks', 2);
    }
  }

  // Corner tower pillars (Step 3)
  for (let y = 2; y <= 7; y++) {
    for (const [px, pz] of [
      [-3, -2],
      [3, -2],
      [-3, 2],
      [3, 2],
      [-2, -3],
      [2, -3],
      [-2, 3],
      [2, 3],
    ]) {
      set(px, y, pz, 'minecraft:stone_bricks', 3);
    }
  }

  // Tower shaft walls & purple glass windows (Step 4)
  for (let y = 3; y <= 7; y++) {
    for (let x = -3; x <= 3; x++) {
      for (let z = -3; z <= 3; z++) {
        const dist = Math.sqrt(x * x + z * z);
        if (dist >= 2.6 && dist <= 3.5) {
          if (z === 3 && x === 0 && (y === 3 || y === 4)) continue;
          const isWindow =
            (y === 4 || y === 6) &&
            ((Math.abs(x) === 3 && z === 0) || (Math.abs(z) === 3 && x === 0));
          set(
            x,
            y,
            z,
            isWindow ? 'minecraft:purple_stained_glass' : 'minecraft:stone_bricks',
            4
          );
        }
      }
    }
  }

  // Upper wooden balcony & spire roof (Step 5)
  for (let x = -3; x <= 3; x++) {
    for (let z = -3; z <= 3; z++) {
      if (Math.abs(x) === 3 || Math.abs(z) === 3) {
        set(x, 8, z, 'minecraft:oak_planks', 5);
      }
    }
  }
  const radii = [3.4, 2.6, 1.8, 1.1, 0.5];
  radii.forEach((rad, idx) => {
    const y = 9 + idx;
    for (let x = -3; x <= 3; x++) {
      for (let z = -3; z <= 3; z++) {
        const d = Math.sqrt(x * x + z * z);
        if (d <= rad && (d >= rad - 1.1 || idx >= 3)) {
          set(x, y, z, 'minecraft:purpur_block', 5);
        }
      }
    }
  });

  // Glowing crystal & lanterns (Step 6)
  set(0, 14, 0, 'minecraft:sea_lantern', 6);
  set(0, 15, 0, 'minecraft:purple_stained_glass', 6);
  set(-1, 4, 4, 'minecraft:lantern', 6);
  set(1, 4, 4, 'minecraft:lantern', 6);

  return Array.from(map.values());
}

function generateMedievalBridgeVoxels(): VoxelCell[] {
  const map = new Map<string, VoxelCell>();
  const set = (x: number, y: number, z: number, blockId: string, stepIndex: number) => {
    map.set(`${x},${y},${z}`, { x, y, z, blockId, stepIndex });
  };

  // River bed & crystal water (Step 1)
  for (let x = -5; x <= 5; x++) {
    for (let z = -3; z <= 3; z++) {
      set(x, 1, z, Math.abs(x) <= 2 ? 'minecraft:water' : 'minecraft:grass_block', 1);
    }
  }

  // Stone bridge piers (Step 2)
  for (const px of [-3, 3]) {
    for (let z = -2; z <= 2; z++) {
      set(px, 2, z, 'minecraft:cobblestone', 2);
      set(px, 3, z, 'minecraft:stone_bricks', 2);
    }
  }

  // Arched deck (Step 3)
  for (let x = -5; x <= 5; x++) {
    const archY = Math.abs(x) <= 1 ? 4 : Math.abs(x) <= 3 ? 3 : 2;
    for (let z = -2; z <= 2; z++) {
      const isEdge = Math.abs(z) === 2;
      set(x, archY, z, isEdge ? 'minecraft:stone_bricks' : 'minecraft:oak_planks', 3);
      if (archY > 2 && isEdge) {
        set(x, archY - 1, z, 'minecraft:cobblestone', 3);
      }
    }
  }

  // Parapets & Oak Railings (Step 4)
  for (let x = -4; x <= 4; x++) {
    const archY = Math.abs(x) <= 1 ? 4 : Math.abs(x) <= 3 ? 3 : 2;
    for (const z of [-2, 2]) {
      set(x, archY + 1, z, Math.abs(x) % 2 === 0 ? 'minecraft:stone_bricks' : 'minecraft:oak_stairs', 4);
    }
  }

  // Torch posts & lanterns (Step 5)
  for (const lx of [-4, 0, 4]) {
    const baseY = Math.abs(lx) <= 1 ? 5 : 3;
    for (const z of [-2, 2]) {
      set(lx, baseY + 1, z, 'minecraft:oak_log', 5);
      set(lx, baseY + 2, z, 'minecraft:lantern', 5);
    }
  }

  return Array.from(map.values());
}

function generateAstralObservatoryVoxels(): VoxelCell[] {
  const map = new Map<string, VoxelCell>();
  const set = (x: number, y: number, z: number, blockId: string, stepIndex: number) => {
    map.set(`${x},${y},${z}`, { x, y, z, blockId, stepIndex });
  };

  // Stone foundation (Step 1)
  for (let x = -4; x <= 4; x++) {
    for (let z = -4; z <= 4; z++) {
      if (x * x + z * z <= 20) {
        set(x, 1, z, 'minecraft:stone_bricks', 1);
      }
    }
  }

  // Oak terrace floor (Step 2)
  for (let x = -3; x <= 3; x++) {
    for (let z = -3; z <= 3; z++) {
      if (x * x + z * z <= 13) {
        set(x, 2, z, 'minecraft:oak_planks', 2);
      }
    }
  }

  // White concrete drum walls + oak columns (Step 3 & 4)
  for (let y = 3; y <= 5; y++) {
    for (let x = -4; x <= 4; x++) {
      for (let z = -4; z <= 4; z++) {
        const d = Math.sqrt(x * x + z * z);
        if (d >= 3.1 && d <= 4.1) {
          if (z >= 3 && Math.abs(x) <= 1 && y <= 4) continue;
          const isPillar = Math.abs(x) === 3 && Math.abs(z) === 2;
          const isGlass = y === 4 && (Math.abs(x) === 4 || Math.abs(z) === 4);
          set(
            x,
            y,
            z,
            isPillar
              ? 'minecraft:oak_log'
              : isGlass
                ? 'minecraft:purple_stained_glass'
                : 'minecraft:white_concrete',
            isPillar ? 3 : 4
          );
        }
      }
    }
  }

  // Observatory Dome (Step 5, layers 6..9)
  const domeLevels = [
    { y: 6, rMin: 2.5, rMax: 3.8 },
    { y: 7, rMin: 1.6, rMax: 2.9 },
    { y: 8, rMin: 0.7, rMax: 2.0 },
    { y: 9, rMin: 0, rMax: 1.1 },
  ];
  for (const lvl of domeLevels) {
    for (let x = -4; x <= 4; x++) {
      for (let z = -4; z <= 4; z++) {
        const d = Math.sqrt(x * x + z * z);
        if (d >= lvl.rMin && d <= lvl.rMax) {
          const isSkylight = x === 0 && z > 0;
          set(
            x,
            lvl.y,
            z,
            isSkylight ? 'minecraft:purple_stained_glass' : 'minecraft:white_concrete',
            5
          );
        }
      }
    }
  }

  // Sea lanterns & telescope spire (Step 6)
  set(0, 3, 0, 'minecraft:sea_lantern', 6);
  set(0, 10, 0, 'minecraft:sea_lantern', 6);
  set(-2, 4, 4, 'minecraft:lantern', 6);
  set(2, 4, 4, 'minecraft:lantern', 6);

  return Array.from(map.values());
}

export const INITIAL_PROJECTS: VoxelProject[] = (() => {
  const cottageVoxels = generateCherryCottageVoxels();
  const cottageSummary = buildProjectSummariesFromVoxels(
    cottageVoxels,
    [
      {
        index: 1,
        titlePt: '1. Fundação de Pedra',
        titleEn: '1. Stone Foundation',
        instructionPt: 'Demarque o perímetro 7×6 com tijolos de pedra sobre o terreno.',
        instructionEn: 'Outline the 7×6 perimeter with stone bricks on the terrain.',
      },
      {
        index: 2,
        titlePt: '2. Piso de Carvalho',
        titleEn: '2. Oak Flooring',
        instructionPt: 'Preencha o piso interno com tábuas de carvalho e posicione a escada de entrada.',
        instructionEn: 'Fill the interior floor with oak planks and place the entrance stair.',
      },
      {
        index: 3,
        titlePt: '3. Pilares Estruturais',
        titleEn: '3. Structural Pillars',
        instructionPt: 'Erga os quatro pilares de tronco de carvalho nos cantos até 4 blocos de altura.',
        instructionEn: 'Raise the four oak log corner pillars 4 blocks high.',
      },
      {
        index: 4,
        titlePt: '4. Paredes & Janelas',
        titleEn: '4. Walls & Windows',
        instructionPt: 'Posicione o concreto branco deixando vãos 2×1 para os vidros tingidos de roxo.',
        instructionEn: 'Place white concrete leaving openings for purple stained glass.',
      },
      {
        index: 5,
        titlePt: '5. Telhado de Cerejeira',
        titleEn: '5. Cherry Roof',
        instructionPt: 'Alterne madeira de cerejeira e blocos de púrpura formando duas águas.',
        instructionEn: 'Alternate cherry planks and purpur blocks to form the pitched roof.',
      },
      {
        index: 6,
        titlePt: '6. Cerejeira & Lanternas',
        titleEn: '6. Sakura & Lanterns',
        instructionPt: 'Finalize com lanternas na varanda e a árvore de cerejeira ao lado esquerdo.',
        instructionEn: 'Finish with porch lanterns and the miniature cherry tree on the left.',
      },
    ],
    0.64
  );

  const wizardVoxels = generateWizardTowerVoxels();
  const wizardSummary = buildProjectSummariesFromVoxels(
    wizardVoxels,
    [
      {
        index: 1,
        titlePt: '1. Base Circular de Pedra',
        titleEn: '1. Circular Stone Base',
        instructionPt: 'Construa a base octogonal misturando tijolos de pedra e pedregulho.',
        instructionEn: 'Build the octagonal base mixing stone bricks and cobblestone.',
      },
      {
        index: 2,
        titlePt: '2. Piso do Salão Arcano',
        titleEn: '2. Arcane Hall Floor',
        instructionPt: 'Assente tábuas de carvalho no interior da torre.',
        instructionEn: 'Lay oak planks across the tower interior.',
      },
      {
        index: 3,
        titlePt: '3. Colunas de Sustentação',
        titleEn: '3. Support Columns',
        instructionPt: 'Suba as 8 colunas periféricas de tijolos de pedra.',
        instructionEn: 'Raise the 8 perimeter stone brick columns.',
      },
      {
        index: 4,
        titlePt: '4. Corpo da Torre & Vitrais',
        titleEn: '4. Tower Walls & Stained Glass',
        instructionPt: 'Feche as paredes deixando janelas verticais de vidro roxo.',
        instructionEn: 'Close walls leaving vertical slots for purple stained glass.',
      },
      {
        index: 5,
        titlePt: '5. Varanda & Pináculo Roxo',
        titleEn: '5. Balcony & Purple Spire',
        instructionPt: 'Monte a varanda de carvalho e o telhado cônico em blocos de púrpura.',
        instructionEn: 'Build the oak balcony and conical purpur spire roof.',
      },
      {
        index: 6,
        titlePt: '6. Cristal Luminoso',
        titleEn: '6. Glowing Crystal',
        instructionPt: 'Instale a lanterna do mar no topo e as lanternas de entrada.',
        instructionEn: 'Install the sea lantern apex crystal and entrance lanterns.',
      },
    ],
    0.35
  );

  const bridgeVoxels = generateMedievalBridgeVoxels();
  const bridgeSummary = buildProjectSummariesFromVoxels(
    bridgeVoxels,
    [
      {
        index: 1,
        titlePt: '1. Leito do Rio & Margens',
        titleEn: '1. Riverbed & Banks',
        instructionPt: 'Prepare o canal de água cristalina e as margens gramadas.',
        instructionEn: 'Prepare the crystal water channel and grass banks.',
      },
      {
        index: 2,
        titlePt: '2. Pilares do Arco',
        titleEn: '2. Arch Piers',
        instructionPt: 'Fixe os dois pilares principais de pedregulho nas margens.',
        instructionEn: 'Anchor the two main cobblestone piers on the banks.',
      },
      {
        index: 3,
        titlePt: '3. Tabuleiro Arqueado',
        titleEn: '3. Arched Deck',
        instructionPt: 'Monte a travessia central em tábuas de carvalho com bordas de pedra.',
        instructionEn: 'Assemble the arched oak plank deck with stone brick edges.',
      },
      {
        index: 4,
        titlePt: '4. Parapeitos & Guarda-Corpo',
        titleEn: '4. Parapets & Railings',
        instructionPt: 'Alterne tijolos de pedra e escadas de carvalho nas laterais.',
        instructionEn: 'Alternate stone bricks and oak stairs along both sides.',
      },
      {
        index: 5,
        titlePt: '5. Postes de Iluminação',
        titleEn: '5. Lantern Posts',
        instructionPt: 'Coloque troncos e lanternas ao longo da ponte.',
        instructionEn: 'Place oak log posts and lanterns along the bridge.',
      },
    ],
    1.0
  );

  const observatoryVoxels = generateAstralObservatoryVoxels();
  const observatorySummary = buildProjectSummariesFromVoxels(
    observatoryVoxels,
    [
      {
        index: 1,
        titlePt: '1. Alicerce Circular',
        titleEn: '1. Circular Foundation',
        instructionPt: 'Assente a fundação circular com tijolos de pedra.',
        instructionEn: 'Lay the circular stone brick foundation.',
      },
      {
        index: 2,
        titlePt: '2. Piso do Terraço',
        titleEn: '2. Terrace Floor',
        instructionPt: 'Instale o piso de tábuas de carvalho.',
        instructionEn: 'Install the oak plank terrace floor.',
      },
      {
        index: 3,
        titlePt: '3. Pilares de Carvalho',
        titleEn: '3. Oak Pillars',
        instructionPt: 'Posicione os 4 troncos de apoio da cúpula.',
        instructionEn: 'Place the 4 oak support logs for the dome.',
      },
      {
        index: 4,
        titlePt: '4. Rotunda em Concreto Branco',
        titleEn: '4. White Concrete Rotunda',
        instructionPt: 'Erga as paredes brancas com visores de vidro roxo.',
        instructionEn: 'Build white concrete walls with purple glass viewports.',
      },
      {
        index: 5,
        titlePt: '5. Cúpula Astral',
        titleEn: '5. Astral Dome',
        instructionPt: 'Feche a cúpula esférica deixando a fenda de observação em vidro roxo.',
        instructionEn: 'Close the dome leaving the observation slit in purple glass.',
      },
      {
        index: 6,
        titlePt: '6. Iluminação Estelar',
        titleEn: '6. Starlight Illumination',
        instructionPt: 'Adicione lanternas do mar no eixo central e lanternas na entrada.',
        instructionEn: 'Add sea lanterns at the core and entrance lanterns.',
      },
    ],
    0.68
  );

  return [
    {
      id: 'cottage-cerejeira',
      title: 'Cottage de Cerejeira',
      fileName: 'cottage_cerejeira.litematic',
      fileSizeKb: 48,
      thumbnailUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCf1Zf4KewlMtFbwdEp9hmPWhnwz0cqP7-ewRNQF1U2WJVRY80rVgiFOQm7cfM6puxnXk6g0lOuh5BNGOsj0cdCJboOzPSVwaXKLlU9dK5faPbaImLHjr344ntw9CYr_GmyXKopIHwlZAuAQjxWP6GC-Aof-H0c8HvXsnahvgawEna8flFUndgsQS2qqEDHf8BVN5qdVi-W8FMz1n-74qVg42spnFD9fPKCHVEU1cs',
      status: 'in_progress',
      favorite: true,
      updatedAtLabelPt: 'Editado há 2 horas',
      updatedAtLabelEn: 'Edited 2 hours ago',
      currentLayer: 4,
      currentStepIndex: 4,
      voxels: cottageVoxels,
      ...cottageSummary,
    },
    {
      id: 'torre-do-mago',
      title: 'Torre do Mago',
      fileName: 'torre_do_mago.litematic',
      fileSizeKb: 92,
      thumbnailUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuD8SP9K8fBa6WumOYqc-94diECVG7AWUIi7kTPxTpEA1msmxY8xdwiNVdWn2OUSsLjA4noCh5lJoL8LIiql_wsZoGYTT2Qf9OujT3OBHQTlgXwG5dRcW3Mlh6ms813lYwiIXloSKP3hHMjExzBHeudrRJoTs94rOiBgyYHlErxjlKWyCPQdnHjWPG42PRen1SYhJkiLzb5dThe2A6MARFRLX13LsdHmgjN2DpBwLsU',
      status: 'in_progress',
      favorite: false,
      updatedAtLabelPt: 'Editado ontem',
      updatedAtLabelEn: 'Edited yesterday',
      currentLayer: 6,
      currentStepIndex: 4,
      voxels: wizardVoxels,
      ...wizardSummary,
    },
    {
      id: 'ponte-medieval',
      title: 'Ponte Medieval',
      fileName: 'ponte_medieval.schem',
      fileSizeKb: 36,
      thumbnailUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDfSDJ5IqgkdfoZSyppZQ8SRTfOkkwVJIt8WvjaT2PRRqA29doMyrCcLkLzvcIV-S5-vIsgV06lVhdQwccnLgJwtRjMcg8gDYyz7ZFNTNFtivOWEta0JcpbV9KqFY_aqDpbc2vRPfIjOK8cyKWaff-4ZQxEbas0sPDzlzzLJ_9PjvBhjlPNn2GmsCghXItzGytI3c-WuapgNMZXaL3HmoZqfNlqNwGAkKkGegObsmQ',
      status: 'completed',
      favorite: true,
      updatedAtLabelPt: 'Editado há 4 dias',
      updatedAtLabelEn: 'Edited 4 days ago',
      currentLayer: bridgeSummary.totalLayers,
      currentStepIndex: bridgeSummary.steps.length,
      voxels: bridgeVoxels,
      ...bridgeSummary,
    },
    {
      id: 'observatorio-astral',
      title: 'Observatório Astral',
      fileName: 'observatorio_astral.schem',
      fileSizeKb: 64,
      thumbnailUrl:
        'https://lh3.googleusercontent.com/aida/ALJJyrDQgg8Rv0L8isL8jPNLgn5jWorAdvwcQ3V6i0D6kCdRdJOC9R1o86f6g0RxtHT0ITnzLqQB7oQE1Y4vZjUyQ0MF8PDP1CVHr3QbgcKK_JqwrQXDeSYwwrtcJxDq0UwUD9zLL6yokue_ZW2DmmC2EdRi1lPxppRjhMBOGo8Ydtn_jBh-fwW0ltjJPIYY_wbAy7lL3DmqTwCwaaUniBB-LIGncF6gEFKCg9H8h1w_6KY2',
      status: 'in_progress',
      favorite: true,
      updatedAtLabelPt: 'Editado hoje',
      updatedAtLabelEn: 'Edited today',
      currentLayer: 5,
      currentStepIndex: 4,
      voxels: observatoryVoxels,
      ...observatorySummary,
    },
  ];
})();
