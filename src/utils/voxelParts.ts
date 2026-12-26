import {
  BuildCalloutTag,
  BuildPartGroup,
  BuildPartId,
  BuildPartStageGroup,
  CameraPreset,
  FocusedBlockStats,
  PartStage,
  ProjectSpaceMetrics,
  VoxelCell,
} from '../types/app';
import { getBlockDef } from '../data/voxelBlueprints';

// Logical beginner build sequence:
// 0. Space Marking -> 1. Floor -> 2. Front -> 3. Left -> 4. Right -> 5. Back -> 6. Roof -> 7-8. Finishing
export const CANONICAL_PART_ORDER: BuildPartId[] = [
  'marking',
  'foundation',
  'south',
  'west',
  'east',
  'north',
  'roof',
  'exterior',
  'decorations',
];

const PART_META: Record<
  BuildPartId,
  {
    titlePt: string;
    titleEn: string;
    descPt: string;
    descEn: string;
    icon: string;
    cameraPreset: CameraPreset;
    isFinishing?: boolean;
    stageTitlesPt: [string, string, string];
    stageTitlesEn: [string, string, string];
    stageDescsPt: [string, string, string];
    stageDescsEn: [string, string, string];
  }
> = {
  marking: {
    titlePt: '0. Marcação do Espaço (Terreno & Casa)',
    titleEn: '0. Space Marking (Lot & House)',
    descPt: 'Delimite o terreno livre e a área exata da casa antes de colocar a fundação.',
    descEn: 'Mark out the open lot and exact house footprint before building the foundation.',
    icon: 'straighten',
    cameraPreset: 'isometric',
    stageTitlesPt: [
      '1. Começo: Espaço do Terreno',
      '2. Meio: Espaço da Casa + Frente',
      '3. Fim: Medidas & Altura Prontas',
    ],
    stageTitlesEn: [
      '1. Start: Full Lot Area',
      '2. Middle: House Footprint + Front',
      '3. Finish: Full 3D Bounds Ready',
    ],
    stageDescsPt: [
      'Separe um terreno plano com a largura e profundidade mostradas na régua externa.',
      'Dentro do terreno, marque os 4 cantos exatos da casa e confira a seta indicando a Frente.',
      'Veja a caixa completa com terreno, área da casa e altura máxima antes da fundação.',
    ],
    stageDescsEn: [
      'Clear a flat plot matching the outer terrain dimensions shown on the ruler.',
      'Inside the lot, stake the 4 corners of the house and check the Front entrance arrow.',
      'Inspect the combined lot, house footprint, and total height before laying the foundation.',
    ],
  },
  foundation: {
    titlePt: '1. Chão & Fundação',
    titleEn: '1. Floor & Foundation',
    descPt: 'Base estrutural e assoalho interno dentro da área marcada.',
    descEn: 'Structural base and interior floor inside the marked footprint.',
    icon: 'foundation',
    cameraPreset: 'isometric',
    stageTitlesPt: ['1. Começo: Alicerce', '2. Meio: Base do Piso', '3. Fim: Assoalho Pronto'],
    stageTitlesEn: ['1. Start: Footing', '2. Middle: Subfloor', '3. Finish: Completed Floor'],
    stageDescsPt: [
      'Posicione o contorno da base seguindo as estacas dos 4 cantos.',
      'Preencha a parte interna da base no nível do chão.',
      'Conclua o piso de madeira e os degraus na frente da entrada.',
    ],
    stageDescsEn: [
      'Place the foundation perimeter following the 4 corner markers.',
      'Fill the inner base at ground level.',
      'Finish with floor planks and front entry steps.',
    ],
  },
  south: {
    titlePt: '2. Parede da Frente (Entrada)',
    titleEn: '2. Front Wall (Entrance)',
    descPt: 'Estrutura por partes: vigas dos lados, miolo com porta/janelas abertas e vidros por último.',
    descEn: 'Structural build: side beams first, wall fill with openings, then glass.',
    icon: 'door_front',
    cameraPreset: 'south',
    stageTitlesPt: [
      '1. Começo: Vigas dos Lados',
      '2. Meio: Miolo & Furos (Porta/Janelas)',
      '3. Fim: Encaixe dos Vidros',
    ],
    stageTitlesEn: [
      '1. Start: Side Beams & Pillars',
      '2. Middle: Infill & Openings',
      '3. Finish: Glass & Closure',
    ],
    stageDescsPt: [
      'Levante primeiro as duas vigas/colunas verticais nas pontas da frente.',
      'Preencha o miolo da parede deixando abertos os vãos da porta e das janelas.',
      'Por último, encaixe os blocos de vidro nos furos das janelas.',
    ],
    stageDescsEn: [
      'Raise both vertical corner beams at the left and right ends first.',
      'Fill the inner wall leaving the door and window cutouts open.',
      'Finish by placing the glass blocks into the open window holes.',
    ],
  },
  west: {
    titlePt: '3. Parede Lado Esquerdo',
    titleEn: '3. Left Side Wall',
    descPt: 'Olhando de frente para a entrada, esta é a parede do lado esquerdo.',
    descEn: 'Facing the entrance, this is the wall on your left side.',
    icon: 'west',
    cameraPreset: 'west',
    stageTitlesPt: [
      '1. Começo: Vigas Lado Esquerdo',
      '2. Meio: Miolo & Furo da Janela',
      '3. Fim: Vidro Lado Esquerdo',
    ],
    stageTitlesEn: [
      '1. Start: Left Side Beams',
      '2. Middle: Infill & Window Cutout',
      '3. Finish: Left Window Glass',
    ],
    stageDescsPt: [
      'Suba primeiro as colunas das duas pontas do lado esquerdo.',
      'Construa o miolo da parede deixando o furo da janela livre no meio.',
      'Encaixe os vidros dentro do vão da janela esquerda.',
    ],
    stageDescsEn: [
      'Raise the vertical columns at both ends of the left wall first.',
      'Build the middle wall infill leaving the window cutout open.',
      'Place the glass blocks inside the left window opening.',
    ],
  },
  east: {
    titlePt: '4. Parede Lado Direito',
    titleEn: '4. Right Side Wall',
    descPt: 'Olhando de frente para a entrada, esta é a parede do lado direito.',
    descEn: 'Facing the entrance, this is the wall on your right side.',
    icon: 'east',
    cameraPreset: 'east',
    stageTitlesPt: [
      '1. Começo: Vigas Lado Direito',
      '2. Meio: Miolo & Furo da Janela',
      '3. Fim: Vidro Lado Direito',
    ],
    stageTitlesEn: [
      '1. Start: Right Side Beams',
      '2. Middle: Infill & Window Cutout',
      '3. Finish: Right Window Glass',
    ],
    stageDescsPt: [
      'Suba primeiro as colunas das duas pontas do lado direito.',
      'Construa o miolo da parede deixando o furo da janela livre no meio.',
      'Encaixe os vidros dentro do vão da janela direita.',
    ],
    stageDescsEn: [
      'Raise the vertical columns at both ends of the right wall first.',
      'Build the middle wall infill leaving the window cutout open.',
      'Place the glass blocks inside the right window opening.',
    ],
  },
  north: {
    titlePt: '5. Parede dos Fundos (Atrás)',
    titleEn: '5. Back Wall (Rear)',
    descPt: 'Parede de trás da construção, oposta à porta da frente.',
    descEn: 'Rear wall opposite the front entrance.',
    icon: 'flip_to_back',
    cameraPreset: 'north',
    stageTitlesPt: [
      '1. Começo: Vigas de Trás',
      '2. Meio: Miolo & Furo da Janela',
      '3. Fim: Vidro dos Fundos',
    ],
    stageTitlesEn: [
      '1. Start: Rear Beams',
      '2. Middle: Infill & Window Cutout',
      '3. Finish: Rear Window Glass',
    ],
    stageDescsPt: [
      'Levante primeiro as duas vigas verticais dos cantos de trás.',
      'Preencha o miolo dos fundos deixando o furo da janela aberto no centro.',
      'Encaixe os vidros no vão central concluindo as 4 paredes.',
    ],
    stageDescsEn: [
      'Raise both rear corner beams first.',
      'Fill the rear wall leaving the center window cutout open.',
      'Insert the glass blocks to complete all four walls.',
    ],
  },
  roof: {
    titlePt: '6. Telhado & Cobertura',
    titleEn: '6. Roof & Canopy',
    descPt: 'Cobertura em etapas: beiral, inclinação e cumeeira.',
    descEn: 'Staged roof build: eaves, slope, and ridge.',
    icon: 'roofing',
    cameraPreset: 'isometric',
    stageTitlesPt: ['1. Começo: Beiral & Base', '2. Meio: Águas & Empenas', '3. Fim: Cumeeira Pronta'],
    stageTitlesEn: ['1. Start: Eaves & Base', '2. Middle: Slopes & Gables', '3. Finish: Ridge Peak'],
    stageDescsPt: [
      'Monte o contorno do beiral apoiado sobre as 4 paredes.',
      'Suba as fileiras inclinadas deixando 1 bloco mais estreito a cada camada.',
      'Arremate a linha mais alta concluindo o telhado.',
    ],
    stageDescsEn: [
      'Build the eaves perimeter resting on top of the 4 walls.',
      'Step inward by 1 block per layer along the roof slope.',
      'Cap the central peak to complete the roof.',
    ],
  },
  exterior: {
    titlePt: '7. Finalização: Área Externa',
    titleEn: '7. Finishing: Exterior Area',
    descPt: 'Etapa pós-estrutura para jardim, caminhos e varanda externa.',
    descEn: 'Post-structure stage for garden, paths, and exterior porch.',
    icon: 'park',
    cameraPreset: 'isometric',
    isFinishing: true,
    stageTitlesPt: ['1. Começo: Terreno', '2. Meio: Caminhos & Degraus', '3. Fim: Base Paisagística'],
    stageTitlesEn: ['1. Start: Terrain', '2. Middle: Paths & Steps', '3. Finish: Landscape Base'],
    stageDescsPt: [
      'Complete o gramado ou piso ao redor dentro do terreno marcado.',
      'Assente o caminho de pedra na frente da porta e degraus.',
      'Finalize troncos externos e contorno do jardim.',
    ],
    stageDescsEn: [
      'Finish the grass or surround within the marked terrain.',
      'Lay the stone path in front of the door and porch steps.',
      'Finish exterior trunks and garden framing.',
    ],
  },
  decorations: {
    titlePt: '8. Finalização: Decorações & Luzes',
    titleEn: '8. Finishing: Decorations & Lights',
    descPt: 'Toque final após a estrutura: folhagens, lanternas e iluminação.',
    descEn: 'Final polish after structure: foliage, lanterns, and lighting.',
    icon: 'auto_awesome',
    cameraPreset: 'isometric',
    isFinishing: true,
    stageTitlesPt: ['1. Começo: Pontos de Luz', '2. Meio: Folhagens & Ornamentos', '3. Fim: Decoração Completa'],
    stageTitlesEn: ['1. Start: Light Points', '2. Middle: Foliage & Accents', '3. Finish: Full Decoration'],
    stageDescsPt: [
      'Posicione as primeiras lanternas na entrada e pontos de iluminação.',
      'Adicione copas de cerejeira e detalhes decorativos.',
      'Conclua toda a iluminação e acabamento estético final.',
    ],
    stageDescsEn: [
      'Place the entrance lanterns and initial light sources.',
      'Add cherry foliage and decorative accents.',
      'Complete all lighting and final aesthetic details.',
    ],
  },
};

function isDecorationBlock(blockId: string): boolean {
  const id = blockId.toLowerCase();
  return (
    id.includes('lantern') ||
    id.includes('torch') ||
    id.includes('leaves') ||
    id.includes('flower') ||
    id.includes('glow')
  );
}

function isGroundLandscapeBlock(blockId: string): boolean {
  const id = blockId.toLowerCase();
  return id.includes('grass') || id.includes('water') || id.includes('dirt') || id.includes('sand');
}

export interface VoxelZoning {
  partId: BuildPartId;
  stage: PartStage;
}

export function computeSpaceMetrics(voxels: VoxelCell[]): ProjectSpaceMetrics {
  if (voxels.length === 0) {
    return {
      terrainMinX: -4,
      terrainMaxX: 4,
      terrainMinZ: -4,
      terrainMaxZ: 4,
      terrainWidth: 9,
      terrainLength: 9,
      houseMinX: -3,
      houseMaxX: 3,
      houseMinZ: -3,
      houseMaxZ: 3,
      houseWidth: 7,
      houseLength: 7,
      totalHeight: 8,
    };
  }

  let terrainMinX = Infinity,
    terrainMaxX = -Infinity,
    terrainMinZ = Infinity,
    terrainMaxZ = -Infinity,
    maxY = -Infinity;

  for (const v of voxels) {
    if (v.x < terrainMinX) terrainMinX = v.x;
    if (v.x > terrainMaxX) terrainMaxX = v.x;
    if (v.z < terrainMinZ) terrainMinZ = v.z;
    if (v.z > terrainMaxZ) terrainMaxZ = v.z;
    if (v.y > maxY) maxY = v.y;
  }

  const wallCandidates = voxels.filter(
    (v) =>
      (v.stepIndex === 3 || v.stepIndex === 4) &&
      !isDecorationBlock(v.blockId) &&
      !isGroundLandscapeBlock(v.blockId)
  );
  const houseSrc =
    wallCandidates.length > 0
      ? wallCandidates
      : voxels.filter((v) => !isGroundLandscapeBlock(v.blockId) && !isDecorationBlock(v.blockId));
  const ref = houseSrc.length > 0 ? houseSrc : voxels;

  let houseMinX = Infinity,
    houseMaxX = -Infinity,
    houseMinZ = Infinity,
    houseMaxZ = -Infinity;

  for (const v of ref) {
    if (v.x < houseMinX) houseMinX = v.x;
    if (v.x > houseMaxX) houseMaxX = v.x;
    if (v.z < houseMinZ) houseMinZ = v.z;
    if (v.z > houseMaxZ) houseMaxZ = v.z;
  }

  return {
    terrainMinX,
    terrainMaxX,
    terrainMinZ,
    terrainMaxZ,
    terrainWidth: terrainMaxX - terrainMinX + 1,
    terrainLength: terrainMaxZ - terrainMinZ + 1,
    houseMinX,
    houseMaxX,
    houseMinZ,
    houseMaxZ,
    houseWidth: houseMaxX - houseMinX + 1,
    houseLength: houseMaxZ - houseMinZ + 1,
    totalHeight: Math.max(1, maxY),
  };
}

export function computeVoxelPartMap(voxels: VoxelCell[]): Map<VoxelCell, BuildPartId> {
  const full = computeVoxelZoningMap(voxels);
  const simple = new Map<VoxelCell, BuildPartId>();
  full.forEach((val, key) => simple.set(key, val.partId));
  return simple;
}

export function computeVoxelZoningMap(voxels: VoxelCell[]): Map<VoxelCell, VoxelZoning> {
  const result = new Map<VoxelCell, VoxelZoning>();
  if (voxels.length === 0) return result;

  const metrics = computeSpaceMetrics(voxels);
  const wallMinX = metrics.houseMinX;
  const wallMaxX = metrics.houseMaxX;
  const wallMinZ = metrics.houseMinZ;
  const wallMaxZ = metrics.houseMaxZ;

  const coreBlocks = voxels.filter((v) => {
    const def = getBlockDef(v.blockId);
    if (isGroundLandscapeBlock(v.blockId) || isDecorationBlock(v.blockId) || def.isRoof) {
      return false;
    }
    return v.stepIndex >= 2 && v.stepIndex <= 4;
  });
  const wallMaxY =
    coreBlocks.length > 0 ? Math.max(...coreBlocks.map((v) => v.y)) : metrics.totalHeight;

  const centerX = (wallMinX + wallMaxX) / 2;
  const centerZ = (wallMinZ + wallMaxZ) / 2;
  const maxStep = voxels.reduce((acc, v) => Math.max(acc, v.stepIndex), 1);

  const buckets = new Map<BuildPartId, VoxelCell[]>();
  for (const id of CANONICAL_PART_ORDER) buckets.set(id, []);

  for (const v of voxels) {
    let assignedPart: BuildPartId;

    if (v.partId) {
      assignedPart = v.partId;
    } else {
      const def = getBlockDef(v.blockId);
      const outsideFootprint =
        v.x < wallMinX || v.x > wallMaxX || v.z < wallMinZ || v.z > wallMaxZ;

      if (
        isDecorationBlock(v.blockId) ||
        (v.stepIndex >= 6 && v.stepIndex === maxStep && v.y >= wallMaxY)
      ) {
        assignedPart = 'decorations';
      } else if (
        isGroundLandscapeBlock(v.blockId) ||
        v.blockId.includes('oak_stairs') ||
        (outsideFootprint && !def.isRoof && v.stepIndex !== 5)
      ) {
        assignedPart = 'exterior';
      } else if (def.isRoof || v.stepIndex === 5) {
        if (v.blockId.includes('oak_log') && outsideFootprint) {
          assignedPart = 'exterior';
        } else if (v.blockId.includes('oak_log') && maxStep === 5) {
          assignedPart = 'decorations';
        } else {
          assignedPart = 'roof';
        }
      } else if (v.y === 1 || v.stepIndex === 1 || v.stepIndex === 2) {
        assignedPart = 'foundation';
      } else if (v.z === wallMinZ) {
        assignedPart = 'north';
      } else if (v.z === wallMaxZ) {
        assignedPart = 'south';
      } else if (v.x === wallMaxX) {
        assignedPart = 'east';
      } else if (v.x === wallMinX) {
        assignedPart = 'west';
      } else {
        const dx = v.x - centerX;
        const dz = v.z - centerZ;
        if (Math.abs(dz) >= Math.abs(dx)) {
          assignedPart = dz <= 0 ? 'north' : 'south';
        } else {
          assignedPart = dx >= 0 ? 'east' : 'west';
        }
      }
    }

    buckets.get(assignedPart)!.push(v);
  }

  buckets.forEach((cells, partId) => {
    if (cells.length === 0) return;

    let minY = Infinity,
      maxY = -Infinity,
      minX = Infinity,
      maxX = -Infinity,
      minZ = Infinity,
      maxZ = -Infinity;
    for (const c of cells) {
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.z < minZ) minZ = c.z;
      if (c.z > maxZ) maxZ = c.z;
    }

    const isWallPart =
      partId === 'north' || partId === 'south' || partId === 'east' || partId === 'west';

    const heightSpan = maxY - minY;
    const sorted = [...cells].sort((a, b) => {
      if (isWallPart) {
        if (partId === 'north' || partId === 'south') {
          if (a.x !== b.x) return a.x - b.x;
          if (a.y !== b.y) return a.y - b.y;
          return a.z - b.z;
        }
        if (a.z !== b.z) return a.z - b.z;
        if (a.y !== b.y) return a.y - b.y;
        return a.x - b.x;
      }
      if (a.y !== b.y) return a.y - b.y;
      if (a.x !== b.x) return a.x - b.x;
      return a.z - b.z;
    });

    const stageBuckets: Record<PartStage, VoxelCell[]> = { 1: [], 2: [], 3: [] };

    if (isWallPart) {
      const isGlassCell = (c: VoxelCell) =>
        getBlockDef(c.blockId).category === 'Vidro' || c.blockId.toLowerCase().includes('glass');
      const hasGlass = sorted.some(isGlassCell);
      const isFrontOrBack = partId === 'north' || partId === 'south';

      const isBeamColumn = (c: VoxelCell) => {
        if (isGlassCell(c)) return false;
        if (c.blockId.toLowerCase().includes('log') || c.stepIndex === 3) return true;
        if (isFrontOrBack) return maxX > minX && (c.x === minX || c.x === maxX);
        return maxZ > minZ && (c.z === minZ || c.z === maxZ);
      };

      if (hasGlass) {
        for (const c of sorted) {
          if (isGlassCell(c)) {
            stageBuckets[3].push(c);
          } else if (isBeamColumn(c)) {
            stageBuckets[1].push(c);
          } else {
            stageBuckets[2].push(c);
          }
        }
      } else {
        const middleCells: VoxelCell[] = [];
        const middleCols: number[] = [];
        for (const c of sorted) {
          if (isBeamColumn(c)) {
            stageBuckets[1].push(c);
          } else {
            middleCells.push(c);
            const colCoord = isFrontOrBack ? c.x : c.z;
            if (!middleCols.includes(colCoord)) middleCols.push(colCoord);
          }
        }
        middleCols.sort((a, b) => a - b);
        const colSplit = Math.ceil(middleCols.length / 2);
        const stage2Cols = new Set(middleCols.slice(0, colSplit));
        for (const c of middleCells) {
          const colCoord = isFrontOrBack ? c.x : c.z;
          if (stage2Cols.has(colCoord) || middleCols.length <= 1) {
            stageBuckets[2].push(c);
          } else {
            stageBuckets[3].push(c);
          }
        }
      }
    } else if (heightSpan >= 2) {
      for (const c of sorted) {
        const ratio = (c.y - minY) / heightSpan;
        let st: PartStage;
        if (partId === 'foundation') {
          st =
            c.y === minY
              ? c.x === minX || c.x === maxX || c.z === minZ || c.z === maxZ
                ? 1
                : 2
              : 3;
        } else if (ratio < 0.34) {
          st = 1;
        } else if (ratio < 0.72) {
          st = 2;
        } else {
          st = 3;
        }
        stageBuckets[st].push(c);
      }
    } else if (partId === 'foundation' || partId === 'exterior') {
      for (const c of sorted) {
        let st: PartStage;
        if (c.y > minY) {
          st = 3;
        } else if (c.x === minX || c.x === maxX || c.z === minZ || c.z === maxZ) {
          st = 1;
        } else {
          st = 2;
        }
        stageBuckets[st].push(c);
      }
    } else {
      sorted.forEach((c, idx) => {
        const st: PartStage =
          idx < sorted.length / 3 ? 1 : idx < (sorted.length * 2) / 3 ? 2 : 3;
        stageBuckets[st].push(c);
      });
    }

    if (
      sorted.length >= 3 &&
      (stageBuckets[1].length === 0 ||
        stageBuckets[2].length === 0 ||
        stageBuckets[3].length === 0)
    ) {
      stageBuckets[1] = [];
      stageBuckets[2] = [];
      stageBuckets[3] = [];
      const cut1 = Math.max(1, Math.floor(sorted.length / 3));
      const cut2 = Math.max(cut1 + 1, Math.floor((sorted.length * 2) / 3));
      sorted.forEach((c, idx) => {
        const st: PartStage = idx < cut1 ? 1 : idx < cut2 ? 2 : 3;
        stageBuckets[st].push(c);
      });
    }

    ([1, 2, 3] as PartStage[]).forEach((st) => {
      for (const c of stageBuckets[st]) {
        result.set(c, { partId, stage: st });
      }
    });
  });

  return result;
}

export function buildPartGroups(voxels: VoxelCell[]): BuildPartGroup[] {
  const metrics = computeSpaceMetrics(voxels);
  const zoningMap = computeVoxelZoningMap(voxels);
  const grouped = new Map<
    BuildPartId,
    {
      count: number;
      mats: Map<string, number>;
      stages: Record<PartStage, { count: number; mats: Map<string, number> }>;
    }
  >();

  for (const v of voxels) {
    const z = zoningMap.get(v) ?? { partId: 'foundation' as BuildPartId, stage: 1 as PartStage };
    if (!grouped.has(z.partId)) {
      grouped.set(z.partId, {
        count: 0,
        mats: new Map(),
        stages: {
          1: { count: 0, mats: new Map() },
          2: { count: 0, mats: new Map() },
          3: { count: 0, mats: new Map() },
        },
      });
    }
    const entry = grouped.get(z.partId)!;
    entry.count += 1;
    entry.mats.set(v.blockId, (entry.mats.get(v.blockId) ?? 0) + 1);

    const stEntry = entry.stages[z.stage];
    stEntry.count += 1;
    stEntry.mats.set(v.blockId, (stEntry.mats.get(v.blockId) ?? 0) + 1);
  }

  const out: BuildPartGroup[] = [];

  // Always inject Phase 0: Marcação do Espaço (Terreno & Casa) dynamically with exact metrics
  const markingMeta = PART_META.marking;
  const markingStages: BuildPartStageGroup[] = [
    {
      stage: 1,
      titlePt: markingMeta.stageTitlesPt[0],
      titleEn: markingMeta.stageTitlesEn[0],
      descPt: `Separe um terreno plano livre de ${metrics.terrainWidth} × ${metrics.terrainLength} blocos no seu mundo.`,
      descEn: `Clear a flat ${metrics.terrainWidth} × ${metrics.terrainLength} block lot in your world.`,
      voxelCount: metrics.terrainWidth * 2 + metrics.terrainLength * 2 - 4,
      materials: [],
    },
    {
      stage: 2,
      titlePt: markingMeta.stageTitlesPt[1],
      titleEn: markingMeta.stageTitlesEn[1],
      descPt: `Dentro do terreno, delimite ${metrics.houseWidth} × ${metrics.houseLength} blocos para as paredes da casa e confira a seta da Frente.`,
      descEn: `Inside the lot, mark the ${metrics.houseWidth} × ${metrics.houseLength} block house footprint and check the Front arrow.`,
      voxelCount: metrics.houseWidth * 2 + metrics.houseLength * 2 - 4,
      materials: [],
    },
    {
      stage: 3,
      titlePt: markingMeta.stageTitlesPt[2],
      titleEn: markingMeta.stageTitlesEn[2],
      descPt: `Área conferida: Terreno ${metrics.terrainWidth}×${metrics.terrainLength}, Casa ${metrics.houseWidth}×${metrics.houseLength} e altura até ${metrics.totalHeight} blocos.`,
      descEn: `Bounds verified: Lot ${metrics.terrainWidth}×${metrics.terrainLength}, House ${metrics.houseWidth}×${metrics.houseLength}, height ${metrics.totalHeight} blocks.`,
      voxelCount: 4,
      materials: [],
    },
  ];

  out.push({
    id: 'marking',
    titlePt: markingMeta.titlePt,
    titleEn: markingMeta.titleEn,
    descPt: `Terreno ${metrics.terrainWidth}×${metrics.terrainLength} • Casa ${metrics.houseWidth}×${metrics.houseLength} blocos`,
    descEn: `Lot ${metrics.terrainWidth}×${metrics.terrainLength} • House ${metrics.houseWidth}×${metrics.houseLength} blocks`,
    icon: markingMeta.icon,
    cameraPreset: markingMeta.cameraPreset,
    voxelCount: metrics.houseWidth * metrics.houseLength,
    materials: [],
    stages: markingStages,
  });

  for (const id of CANONICAL_PART_ORDER) {
    if (id === 'marking') continue;
    const data = grouped.get(id);
    if (!data || data.count === 0) continue;
    const meta = PART_META[id];
    const materials = Array.from(data.mats.entries())
      .map(([blockId, count]) => ({ blockId, count }))
      .sort((a, b) => b.count - a.count);

    const stages: BuildPartStageGroup[] = ([1, 2, 3] as PartStage[]).map((stageNum, idx) => {
      const sData = data.stages[stageNum];
      const stageMats = Array.from(sData.mats.entries())
        .map(([blockId, count]) => ({ blockId, count }))
        .sort((a, b) => b.count - a.count);
      return {
        stage: stageNum,
        titlePt: meta.stageTitlesPt[idx],
        titleEn: meta.stageTitlesEn[idx],
        descPt: meta.stageDescsPt[idx],
        descEn: meta.stageDescsEn[idx],
        voxelCount: sData.count,
        materials: stageMats,
      };
    });

    out.push({
      id,
      titlePt: meta.titlePt,
      titleEn: meta.titleEn,
      descPt: meta.descPt,
      descEn: meta.descEn,
      icon: meta.icon,
      cameraPreset: meta.cameraPreset,
      isFinishing: meta.isFinishing,
      voxelCount: data.count,
      materials,
      stages,
    });
  }

  return out;
}

/**
 * Generates plain-language beginner side/orientation notes kept cleanly
 * in the side panel (never floating over the 3D blocks).
 */
export function extractBeginnerCallouts(voxels: VoxelCell[]): BuildCalloutTag[] {
  if (voxels.length === 0) return [];

  const zoning = computeVoxelZoningMap(voxels);
  const byPart = new Map<BuildPartId, VoxelCell[]>();
  for (const id of CANONICAL_PART_ORDER) byPart.set(id, []);
  voxels.forEach((v) => {
    const z = zoning.get(v);
    if (z) byPart.get(z.partId)?.push(v);
  });

  const metrics = computeSpaceMetrics(voxels);
  const minX = metrics.houseMinX;
  const maxX = metrics.houseMaxX;
  const maxZ = metrics.houseMaxZ;
  const centerX = Math.round((minX + maxX) / 2);

  const occupied = new Set<string>();
  for (const v of voxels) {
    occupied.add(`${Math.round(v.x)},${Math.round(v.y)},${Math.round(v.z)}`);
  }

  const callouts: BuildCalloutTag[] = [];

  // 1. Front of project
  const frontVoxels = byPart.get('south') ?? [];
  const frontMinY = frontVoxels.length ? Math.min(...frontVoxels.map((v) => v.y)) : 2;
  callouts.push({
    id: 'front',
    kind: 'front',
    targetPartId: frontVoxels.length > 0 ? 'south' : 'marking',
    cameraPreset: 'south',
    x: centerX,
    y: frontMinY,
    z: maxZ,
    shortLabelPt: 'Frente',
    shortLabelEn: 'Front',
    titlePt: 'Lado da Frente (Entrada)',
    titleEn: 'Front Entrance Side',
    commentPt: `A seta amarela no chão aponta para a Frente. Olhando para cá, a parede tem ${metrics.houseWidth} blocos de largura.`,
    commentEn: `The yellow ground arrow marks the Front. Facing here, the front wall spans ${metrics.houseWidth} blocks wide.`,
    icon: 'explore',
  });

  // 2. Front door gap
  if (frontVoxels.length > 0) {
    let doorX = centerX;
    let doorY = frontMinY;
    for (let x = minX + 1; x <= maxX - 1; x++) {
      if (
        !occupied.has(`${x},${frontMinY},${Math.round(maxZ)}`) &&
        occupied.has(`${x - 1},${frontMinY},${Math.round(maxZ)}`)
      ) {
        doorX = x;
        doorY = frontMinY;
        break;
      }
    }
    callouts.push({
      id: 'door',
      kind: 'door',
      targetPartId: 'south',
      cameraPreset: 'south',
      x: doorX,
      y: doorY,
      z: maxZ,
      shortLabelPt: 'Porta',
      shortLabelEn: 'Door',
      titlePt: 'Porta da Frente',
      titleEn: 'Front Door',
      commentPt:
        'Fica no centro da parede da frente. Deixe um espaço vazio de 2 blocos de altura para encaixar sua porta.',
      commentEn:
        'Centered on the front wall. Leave a 2-block-tall gap open for your door.',
      icon: 'door_front',
    });
  }

  // 3. Left side & window
  const westVoxels = byPart.get('west') ?? [];
  if (westVoxels.length > 0) {
    const westGlass = westVoxels.filter((v) => getBlockDef(v.blockId).category === 'Vidro');
    const anchor = westGlass[0] ?? westVoxels[0];
    callouts.push({
      id: 'window-left',
      kind: 'window_left',
      targetPartId: 'west',
      cameraPreset: 'west',
      x: anchor.x,
      y: anchor.y,
      z: anchor.z,
      shortLabelPt: westGlass.length > 0 ? 'Janela Esq.' : 'Lado Esq.',
      shortLabelEn: westGlass.length > 0 ? 'Left Window' : 'Left Side',
      titlePt: westGlass.length > 0 ? 'Janela do Lado Esquerdo' : 'Parede do Lado Esquerdo',
      titleEn: westGlass.length > 0 ? 'Left Side Window' : 'Left Side Wall',
      commentPt: `Olhando para a Frente, fica à sua esquerda (${metrics.houseLength} blocos de profundidade). ${
        westGlass.length > 0 ? 'Leva vidro na altura do meio da parede.' : ''
      }`,
      commentEn: `Facing the Front, this side is on your left (${metrics.houseLength} blocks deep).`,
      icon: westGlass.length > 0 ? 'window' : 'west',
    });
  }

  // 4. Right side & window
  const eastVoxels = byPart.get('east') ?? [];
  if (eastVoxels.length > 0) {
    const eastGlass = eastVoxels.filter((v) => getBlockDef(v.blockId).category === 'Vidro');
    const anchor = eastGlass[0] ?? eastVoxels[0];
    callouts.push({
      id: 'window-right',
      kind: 'window_right',
      targetPartId: 'east',
      cameraPreset: 'east',
      x: anchor.x,
      y: anchor.y,
      z: anchor.z,
      shortLabelPt: eastGlass.length > 0 ? 'Janela Dir.' : 'Lado Dir.',
      shortLabelEn: eastGlass.length > 0 ? 'Right Window' : 'Right Side',
      titlePt: eastGlass.length > 0 ? 'Janela do Lado Direito' : 'Parede do Lado Direito',
      titleEn: eastGlass.length > 0 ? 'Right Side Window' : 'Right Side Wall',
      commentPt: `Olhando para a Frente, fica à sua direita (${metrics.houseLength} blocos). ${
        eastGlass.length > 0 ? 'Alinhe os vidros na mesma altura do lado esquerdo.' : ''
      }`,
      commentEn: `Facing the Front, this side is on your right (${metrics.houseLength} blocks).`,
      icon: eastGlass.length > 0 ? 'window' : 'east',
    });
  }

  // 5. Back wall
  const northVoxels = byPart.get('north') ?? [];
  if (northVoxels.length > 0) {
    const northGlass = northVoxels.filter((v) => getBlockDef(v.blockId).category === 'Vidro');
    const anchor = northGlass[0] ?? northVoxels[0];
    callouts.push({
      id: 'back',
      kind: 'back',
      targetPartId: 'north',
      cameraPreset: 'north',
      x: anchor.x,
      y: anchor.y,
      z: anchor.z,
      shortLabelPt: 'Fundos',
      shortLabelEn: 'Back',
      titlePt: 'Lado de Trás (Fundos)',
      titleEn: 'Back Wall (Rear)',
      commentPt: `Fica do lado oposto à entrada (${metrics.houseWidth} blocos de largura). Feche antes de montar o telhado.`,
      commentEn: `Opposite the entrance (${metrics.houseWidth} blocks wide). Complete before building the roof.`,
      icon: 'flip_to_back',
    });
  }

  // 6. Decorations & Lighting
  const decorVoxels = byPart.get('decorations') ?? [];
  if (decorVoxels.length > 0) {
    const anchor = decorVoxels[0];
    callouts.push({
      id: 'decor',
      kind: 'decor',
      targetPartId: 'decorations',
      cameraPreset: 'isometric',
      x: anchor.x,
      y: anchor.y,
      z: anchor.z,
      shortLabelPt: 'Decoração',
      shortLabelEn: 'Decor',
      titlePt: 'Finalização: Decoração & Luzes',
      titleEn: 'Finishing: Decor & Lights',
      commentPt:
        'Última etapa! Só coloque lanternas, árvores e folhas depois que todas as paredes e o telhado estiverem prontos.',
      commentEn:
        'Final step! Place lanterns, trees, and foliage only after walls and roof are finished.',
      icon: 'auto_awesome',
    });
  }

  return callouts;
}

/**
 * Returns the vertical stack height (in blocks) placed in the active phase ONLY,
 * without leaking the total project ceiling before reaching it.
 */
export function computePhaseStackHeight(
  voxels: VoxelCell[],
  buildMode: 'layers' | 'parts',
  currentLayer: number,
  isolateLayer: boolean,
  activePart: BuildPartId,
  activePartStage: PartStage,
  isolatePart: boolean
): number {
  if (voxels.length === 0) return 1;
  const metrics = computeSpaceMetrics(voxels);

  if (buildMode === 'layers') {
    return isolateLayer ? 1 : Math.max(1, Math.min(metrics.totalHeight, currentLayer));
  }

  if (activePart === 'marking') {
    if (activePartStage === 1) return 1;
    if (activePartStage === 2) return 2;
    return metrics.totalHeight;
  }

  const zoning = computeVoxelZoningMap(voxels);
  const activePos = CANONICAL_PART_ORDER.indexOf(activePart);
  let minY = Infinity;
  let maxY = -Infinity;

  for (const v of voxels) {
    const z = zoning.get(v);
    if (!z) continue;
    const vPos = CANONICAL_PART_ORDER.indexOf(z.partId);
    const included = isolatePart
      ? z.partId === activePart && z.stage <= activePartStage
      : (vPos !== -1 && activePos !== -1 && vPos < activePos) ||
        (z.partId === activePart && z.stage <= activePartStage);
    if (included) {
      if (v.y < minY) minY = v.y;
      if (v.y > maxY) maxY = v.y;
    }
  }

  if (minY === Infinity) return 1;
  return isolatePart ? Math.max(1, maxY - minY + 1) : Math.max(1, maxY);
}

/**
 * Computes how many blocks & vertical column stack height belong to a specific blockId
 * in the currently active phase so builders can place one block type at a time.
 */
export function computeFocusedBlockStats(
  voxels: VoxelCell[],
  buildMode: 'layers' | 'parts',
  currentLayer: number,
  activeStepIndex: number,
  activePart: BuildPartId,
  activePartStage: PartStage,
  blockId: string | null
): FocusedBlockStats | null {
  if (!blockId || voxels.length === 0) return null;
  if (buildMode === 'parts' && activePart === 'marking') return null;

  const zoning = buildMode === 'parts' ? computeVoxelZoningMap(voxels) : null;
  const colCounts = new Map<string, number>();
  let totalCount = 0;

  for (const v of voxels) {
    if (v.blockId !== blockId) continue;

    let inActivePhase = false;
    if (buildMode === 'parts' && zoning) {
      const z = zoning.get(v);
      inActivePhase = Boolean(z && z.partId === activePart && z.stage === activePartStage);
    } else {
      inActivePhase = v.y === currentLayer || v.stepIndex === activeStepIndex;
    }

    if (!inActivePhase) continue;
    totalCount += 1;
    const colKey = `${Math.round(v.x)},${Math.round(v.z)}`;
    colCounts.set(colKey, (colCounts.get(colKey) ?? 0) + 1);
  }

  if (totalCount === 0) return null;

  let maxColumnStack = 0;
  let minColumnStack = Infinity;
  colCounts.forEach((count) => {
    if (count > maxColumnStack) maxColumnStack = count;
    if (count < minColumnStack) minColumnStack = count;
  });

  return {
    blockId,
    totalCount,
    columnsCount: colCounts.size,
    maxColumnStack: Math.max(1, maxColumnStack),
    minColumnStack: minColumnStack === Infinity ? 1 : minColumnStack,
  };
}


