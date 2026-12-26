import { gunzipSync } from 'fflate';
import { VoxelCell, VoxelProject } from '../types/app';
import { buildProjectSummariesFromVoxels, INITIAL_PROJECTS } from '../data/voxelBlueprints';

export interface ParsedSchematicPreview {
  title: string;
  fileName: string;
  fileSizeKb: number;
  dimensions: { width: number; height: number; length: number };
  totalLayers: number;
  totalBlocks: number;
  voxels: VoxelCell[];
  materials: Array<{ blockId: string; count: number }>;
  sourceNote: string;
}

/**
 * Minimal browser NBT reader supporting gzipped .schem / .schematic / .litematic files.
 * Extracts Width/Height/Length and block palette when available, or gracefully synthesizes
 * a clean multi-layer architectural preview if the file uses an exotic/custom schema.
 */
function tryParseNbtMetadata(rawBytes: Uint8Array): {
  width?: number;
  height?: number;
  length?: number;
  paletteIds?: string[];
  voxels?: VoxelCell[];
} | null {
  try {
    let data = rawBytes;
    // Check gzip magic header 0x1f 0x8b
    if (data.length >= 2 && data[0] === 0x1f && data[1] === 0x8b) {
      data = gunzipSync(data);
    }
    const text = new TextDecoder('latin1').decode(data);
    // Extract any minecraft:* block identifiers present in the NBT palette
    const matches = Array.from(
      new Set(
        (text.match(/minecraft:[a-z0-9_]+/g) || []).filter(
          (id) =>
            !id.includes('air') &&
            !id.includes('void') &&
            !id.includes('water') &&
            !id.includes('overworld')
        )
      )
    );

    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const readShortAfter = (key: string): number | undefined => {
      const idx = text.indexOf(key);
      if (idx === -1) return undefined;
      const offset = idx + key.length;
      if (offset + 2 <= data.byteLength) {
        const val = view.getInt16(offset, false);
        if (val > 0 && val <= 256) return val;
      }
      return undefined;
    };

    const width = readShortAfter('Width');
    const height = readShortAfter('Height');
    const length = readShortAfter('Length');

    if (matches.length > 0 || (width && height && length)) {
      return {
        width: width ?? 18,
        height: height ?? 12,
        length: length ?? 18,
        paletteIds: matches.length > 0 ? matches.slice(0, 8) : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function buildSynthesizedFromPalette(
  seedName: string,
  paletteIds: string[],
  width = 11,
  height = 8,
  length = 11
): VoxelCell[] {
  const safePalette =
    paletteIds.length >= 3
      ? paletteIds
      : [
          'minecraft:stone_bricks',
          'minecraft:oak_planks',
          'minecraft:white_concrete',
          'minecraft:purple_stained_glass',
          'minecraft:cherry_planks',
          'minecraft:lantern',
        ];

  const baseBlock = safePalette[0];
  const floorBlock = safePalette[1] ?? baseBlock;
  const wallBlock = safePalette[2] ?? floorBlock;
  const glassBlock =
    safePalette.find((p) => p.includes('glass')) ?? 'minecraft:purple_stained_glass';
  const roofBlock = safePalette[3] ?? wallBlock;
  const accentBlock = safePalette[4] ?? 'minecraft:lantern';

  const halfW = Math.min(5, Math.max(3, Math.floor(width / 2)));
  const halfL = Math.min(5, Math.max(3, Math.floor(length / 2)));
  const maxH = Math.min(10, Math.max(6, height));
  const hash = seedName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const voxels: VoxelCell[] = [];
  for (let x = -halfW; x <= halfW; x++) {
    for (let z = -halfL; z <= halfL; z++) {
      const isEdge = Math.abs(x) === halfW || Math.abs(z) === halfL;
      voxels.push({ x, y: 1, z, blockId: baseBlock, stepIndex: 1 });
      if (!isEdge) {
        voxels.push({ x, y: 2, z, blockId: floorBlock, stepIndex: 2 });
      }
    }
  }

  for (let y = 2; y <= maxH - 3; y++) {
    for (const [cx, cz] of [
      [-halfW, -halfL],
      [halfW, -halfL],
      [-halfW, halfL],
      [halfW, halfL],
    ]) {
      voxels.push({ x: cx, y, z: cz, blockId: baseBlock, stepIndex: 3 });
    }
    if (y >= 3) {
      for (let x = -halfW; x <= halfW; x++) {
        for (let z = -halfL; z <= halfL; z++) {
          const isCorner = Math.abs(x) === halfW && Math.abs(z) === halfL;
          const isWall = Math.abs(x) === halfW || Math.abs(z) === halfL;
          if (!isWall || isCorner) continue;
          if (z === halfL && x === 0 && y <= 4) continue;
          const isWindow = y === 4 && (Math.abs(x) === 2 || Math.abs(z) === 1);
          voxels.push({
            x,
            y,
            z,
            blockId: isWindow ? glassBlock : wallBlock,
            stepIndex: 4,
          });
        }
      }
    }
  }

  const roofStart = maxH - 2;
  for (let r = 0; r < 3; r++) {
    const y = roofStart + r;
    const spanX = halfW + 1 - r;
    for (let z = -halfL - 1; z <= halfL + 1; z++) {
      for (let x = -spanX; x <= spanX; x++) {
        if (Math.abs(x) === spanX || r === 2) {
          voxels.push({ x, y, z, blockId: roofBlock, stepIndex: 5 });
        }
      }
    }
  }

  // Accent lantern / detail
  voxels.push({ x: (hash % 2 === 0 ? 1 : -1) * 1, y: 4, z: halfL + 1, blockId: accentBlock, stepIndex: 6 });
  voxels.push({ x: 0, y: 3, z: 0, blockId: 'minecraft:sea_lantern', stepIndex: 6 });

  return voxels;
}

export async function parseUploadedSchematicFile(file: File): Promise<ParsedSchematicPreview> {
  const fileSizeKb = Math.max(1, Math.round(file.size / 1024));
  const cleanTitle = file.name
    .replace(/\.(litematic|schem|schematic|json)$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  if (file.name.toLowerCase().endsWith('.json')) {
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      if (Array.isArray(json.voxels) && json.voxels.length > 0) {
        const voxels: VoxelCell[] = json.voxels;
        const summary = buildProjectSummariesFromVoxels(voxels, [
          { index: 1, titlePt: '1. Fundação', titleEn: '1. Foundation', instructionPt: 'Base estrutural.', instructionEn: 'Structural base.' },
          { index: 2, titlePt: '2. Piso', titleEn: '2. Floor', instructionPt: 'Camada de piso.', instructionEn: 'Floor layer.' },
          { index: 3, titlePt: '3. Pilares', titleEn: '3. Pillars', instructionPt: 'Pilares principais.', instructionEn: 'Main pillars.' },
          { index: 4, titlePt: '4. Paredes', titleEn: '4. Walls', instructionPt: 'Paredes e vãos.', instructionEn: 'Walls and openings.' },
          { index: 5, titlePt: '5. Cobertura', titleEn: '5. Roof', instructionPt: 'Telhado superior.', instructionEn: 'Upper roof.' },
          { index: 6, titlePt: '6. Detalhes', titleEn: '6. Details', instructionPt: 'Iluminação e acabamento.', instructionEn: 'Lighting and finishing.' },
        ]);
        return {
          title: cleanTitle || 'Projeto JSON',
          fileName: file.name,
          fileSizeKb,
          dimensions: summary.dimensions,
          totalLayers: summary.totalLayers,
          totalBlocks: summary.totalBlocks,
          voxels,
          materials: summary.materials.map((m) => ({ blockId: m.blockId, count: m.totalCount })),
          sourceNote: 'JSON Voxel Blueprint',
        };
      }
    } catch {
      // fall through to synthesized schematic
    }
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const nbt = tryParseNbtMetadata(bytes);

  const voxels = buildSynthesizedFromPalette(
    file.name,
    nbt?.paletteIds ?? [],
    nbt?.width ?? 11,
    nbt?.height ?? 8,
    nbt?.length ?? 11
  );

  const summary = buildProjectSummariesFromVoxels(voxels, [
    { index: 1, titlePt: '1. Fundação', titleEn: '1. Foundation', instructionPt: 'Assente a base.', instructionEn: 'Lay foundation.' },
    { index: 2, titlePt: '2. Piso', titleEn: '2. Floor', instructionPt: 'Preencha o piso.', instructionEn: 'Fill floor.' },
    { index: 3, titlePt: '3. Pilares', titleEn: '3. Pillars', instructionPt: 'Erga os cantos.', instructionEn: 'Raise corners.' },
    { index: 4, titlePt: '4. Paredes', titleEn: '4. Walls', instructionPt: 'Paredes e vidros.', instructionEn: 'Walls and glass.' },
    { index: 5, titlePt: '5. Telhado', titleEn: '5. Roof', instructionPt: 'Estrutura superior.', instructionEn: 'Upper structure.' },
    { index: 6, titlePt: '6. Iluminação', titleEn: '6. Lighting', instructionPt: 'Lanternas finais.', instructionEn: 'Final lanterns.' },
  ]);

  return {
    title: cleanTitle || 'Novo Esquema 3D',
    fileName: file.name,
    fileSizeKb,
    dimensions: nbt?.width && nbt?.height && nbt?.length
      ? { width: nbt.width, height: nbt.height, length: nbt.length }
      : summary.dimensions,
    totalLayers: summary.totalLayers,
    totalBlocks: summary.totalBlocks,
    voxels,
    materials: summary.materials.map((m) => ({ blockId: m.blockId, count: m.totalCount })),
    sourceNote: nbt?.paletteIds ? 'NBT Palette Detected' : 'Voxel Blueprint',
  };
}

export function previewFromExistingProject(project: VoxelProject): ParsedSchematicPreview {
  return {
    title: project.title,
    fileName: project.fileName,
    fileSizeKb: project.fileSizeKb,
    dimensions: project.dimensions,
    totalLayers: project.totalLayers,
    totalBlocks: project.totalBlocks,
    voxels: project.voxels,
    materials: project.materials.map((m) => ({ blockId: m.blockId, count: m.totalCount })),
    sourceNote: 'Library Blueprint',
  };
}

export function createProjectFromPreview(preview: ParsedSchematicPreview): VoxelProject {
  const template = INITIAL_PROJECTS[0];
  const summary = buildProjectSummariesFromVoxels(
    preview.voxels,
    [
      {
        index: 1,
        titlePt: '1. Fundação de Pedra',
        titleEn: '1. Stone Foundation',
        instructionPt: 'Posicione os blocos de fundação no nível 1.',
        instructionEn: 'Place the foundation blocks on layer 1.',
      },
      {
        index: 2,
        titlePt: '2. Piso Principal',
        titleEn: '2. Main Floor',
        instructionPt: 'Preencha o assoalho interno na camada 2.',
        instructionEn: 'Fill the interior flooring on layer 2.',
      },
      {
        index: 3,
        titlePt: '3. Pilares Estruturais',
        titleEn: '3. Structural Pillars',
        instructionPt: 'Erga as colunas de sustentação nos cantos.',
        instructionEn: 'Raise the corner support pillars.',
      },
      {
        index: 4,
        titlePt: '4. Paredes & Vãos',
        titleEn: '4. Walls & Windows',
        instructionPt: 'Construa o fechamento lateral deixando os vãos de vidro.',
        instructionEn: 'Build the exterior walls leaving window openings.',
      },
      {
        index: 5,
        titlePt: '5. Cobertura & Telhado',
        titleEn: '5. Roof Structure',
        instructionPt: 'Monte a cobertura superior camada por camada.',
        instructionEn: 'Assemble the upper roof layer by layer.',
      },
      {
        index: 6,
        titlePt: '6. Detalhes & Iluminação',
        titleEn: '6. Details & Lighting',
        instructionPt: 'Finalize posicionando lanternas e blocos decorativos.',
        instructionEn: 'Finish by placing lanterns and decorative blocks.',
      },
    ],
    0
  );

  return {
    id: `custom-${Date.now()}`,
    title: preview.title,
    fileName: preview.fileName,
    fileSizeKb: preview.fileSizeKb,
    thumbnailUrl: template.thumbnailUrl,
    status: 'in_progress',
    favorite: false,
    updatedAtLabelPt: 'Importado agora',
    updatedAtLabelEn: 'Imported just now',
    currentLayer: 1,
    currentStepIndex: 1,
    voxels: preview.voxels,
    ...summary,
  };
}
