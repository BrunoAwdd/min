import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BuildCalloutTag,
  BuildMode,
  BuildPartId,
  CameraPreset,
  Language,
  PartStage,
  VoxelCell,
} from '../types/app';
import { getBlockDef } from '../data/voxelBlueprints';
import { UI_COPY } from '../data/i18n';
import {
  CANONICAL_PART_ORDER,
  computeSpaceMetrics,
  computeVoxelZoningMap,
  VoxelZoning,
} from '../utils/voxelParts';
import { MaterialIcon } from './MaterialIcon';

export interface InspectedVoxel {
  x: number;
  y: number;
  z: number;
  blockId: string;
  name: string;
}

interface VoxelViewport3DProps {
  voxels: VoxelCell[];
  currentLayer: number;
  maxLayer: number;
  activeStepIndex: number;
  isolateLayer: boolean;
  hideRoof: boolean;
  showHoloGuides: boolean;
  autoRotate: boolean;
  cameraPreset: CameraPreset;
  cameraActionTick: { type: 'zoomIn' | 'zoomOut' | 'center' | 'preset'; seq: number };
  language: Language;
  buildMode?: BuildMode;
  activePart?: BuildPartId;
  activePartStage?: PartStage;
  isolatePart?: boolean;
  partOrder?: BuildPartId[];
  showRuler?: boolean;
  showFloorFrontArrow?: boolean;
  showCompass?: boolean;
  highlightedCallout?: BuildCalloutTag | null;
  interactionMode?: 'orbit' | 'pan';
  focusedBlockId?: string | null;
  onSelectVoxel?: (voxel: InspectedVoxel | null) => void;
  className?: string;
}

interface RulerHudAnchor {
  wx: number;
  wy: number;
  wz: number;
  label: string;
}

const _mat4 = new THREE.Matrix4();
const _vec3 = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function createProceduralBlockTexture(
  colorHex: string,
  accentHex: string,
  pattern: 'wood' | 'stone' | 'glass' | 'leaves' | 'lantern' | 'solid'
): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, size, size);

  if (pattern === 'wood') {
    ctx.fillStyle = accentHex;
    for (let y = 0; y < size; y += 16) {
      ctx.fillRect(0, y, size, 2);
    }
    ctx.globalAlpha = 0.25;
    for (let x = 8; x < size; x += 20) {
      ctx.fillRect(x, 0, 2, size);
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'stone') {
    ctx.fillStyle = accentHex;
    for (let y = 0; y < size; y += 16) {
      ctx.fillRect(0, y, size, 2);
      const offset = (y / 16) % 2 === 0 ? 0 : 16;
      for (let x = offset; x < size; x += 32) {
        ctx.fillRect(x, y, 2, 16);
      }
    }
  } else if (pattern === 'leaves') {
    ctx.fillStyle = accentHex;
    for (let i = 0; i < 24; i++) {
      const rx = ((i * 23) % 56) + 2;
      const ry = ((i * 37) % 56) + 2;
      ctx.fillRect(rx, ry, 6, 6);
    }
  } else if (pattern === 'glass') {
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, size - 4, size - 4);
    ctx.beginPath();
    ctx.moveTo(12, 18);
    ctx.lineTo(24, 6);
    ctx.moveTo(36, 52);
    ctx.lineTo(52, 36);
    ctx.stroke();
  } else if (pattern === 'lantern') {
    ctx.fillStyle = accentHex;
    ctx.fillRect(10, 10, size - 20, size - 20);
    ctx.fillStyle = '#fff9df';
    ctx.fillRect(18, 18, size - 36, size - 36);
  }

  ctx.strokeStyle = 'rgba(35, 25, 66, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

function disposeGroupChildren(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      const meshLike = obj as THREE.Mesh | THREE.Line | THREE.LineSegments;
      if (meshLike.geometry) {
        meshLike.geometry.dispose();
      }
      const mat = meshLike.material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => m.dispose());
      } else if (mat) {
        mat.dispose();
      }
    });
  }
}

export const VoxelViewport3D: React.FC<VoxelViewport3DProps> = ({
  voxels,
  currentLayer,
  maxLayer,
  activeStepIndex,
  isolateLayer,
  hideRoof,
  showHoloGuides,
  autoRotate,
  cameraPreset,
  cameraActionTick,
  language,
  buildMode = 'layers',
  activePart = 'marking',
  activePartStage = 3,
  isolatePart = true,
  partOrder = CANONICAL_PART_ORDER,
  showRuler = false,
  showFloorFrontArrow = false,
  showCompass = false,
  highlightedCallout = null,
  interactionMode = 'orbit',
  focusedBlockId = null,
  onSelectVoxel,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const compassRingRef = useRef<HTMLDivElement | null>(null);
  const compassLabelRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const rulerXRef = useRef<HTMLDivElement | null>(null);
  const rulerZRef = useRef<HTMLDivElement | null>(null);
  const rulerYRef = useRef<HTMLDivElement | null>(null);
  const floorFrontBadgeRef = useRef<HTMLDivElement | null>(null);

  const [webglError, setWebglError] = useState(false);

  const spaceMetrics = useMemo(() => computeSpaceMetrics(voxels), [voxels]);

  const propsRef = useRef({
    voxels,
    currentLayer,
    maxLayer,
    activeStepIndex,
    isolateLayer,
    hideRoof,
    showHoloGuides,
    autoRotate,
    cameraPreset,
    language,
    buildMode,
    activePart,
    activePartStage,
    isolatePart,
    partOrder,
    showRuler,
    showFloorFrontArrow,
    showCompass,
    highlightedCallout,
    focusedBlockId,
    onSelectVoxel,
  });
  propsRef.current = {
    voxels,
    currentLayer,
    maxLayer,
    activeStepIndex,
    isolateLayer,
    hideRoof,
    showHoloGuides,
    autoRotate,
    cameraPreset,
    language,
    buildMode,
    activePart,
    activePartStage,
    isolatePart,
    partOrder,
    showRuler,
    showFloorFrontArrow,
    showCompass,
    highlightedCallout,
    focusedBlockId,
    onSelectVoxel,
  };

  const hudAnchorsRef = useRef<{
    rulerX: RulerHudAnchor | null;
    rulerZ: RulerHudAnchor | null;
    rulerY: RulerHudAnchor | null;
    floorFront: { wx: number; wy: number; wz: number } | null;
  }>({
    rulerX: null,
    rulerZ: null,
    rulerY: null,
    floorFront: null,
  });

  const sceneApiRef = useRef<{
    rebuildVoxels: () => void;
    updateCalloutBeacon: () => void;
    applyCameraPreset: (preset: CameraPreset) => void;
    zoomBy: (factor: number) => void;
    setAutoRotate: (val: boolean) => void;
    setInteractionMode: (mode: 'orbit' | 'pan') => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;

    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) {
        isSoftwareGl = true;
      } else {
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param) || '');
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      }

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 260);
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f5f2fc');
    scene.fog = new THREE.FogExp2('#f5f2fc', 0.015);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
    camera.position.set(14, 12, 14);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.5;
    controls.maxDistance = 85;
    controls.minPolarAngle = 0.02;
    controls.maxPolarAngle = Math.PI - 0.02;
    controls.screenSpacePanning = true;
    controls.enablePan = true;
    controls.panSpeed = 1.25;
    controls.zoomSpeed = 1.2;
    controls.zoomToCursor = true;
    controls.autoRotateSpeed = 1.8;

    const hemiLight = new THREE.HemisphereLight('#efe8ff', '#e4dbf4', 0.92);
    hemiLight.position.set(0, 30, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff6ea', 1.45);
    keyLight.position.set(14, 22, 12);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 55;
    keyLight.shadow.camera.left = -14;
    keyLight.shadow.camera.right = 14;
    keyLight.shadow.camera.top = 14;
    keyLight.shadow.camera.bottom = -14;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#d8ceff', 0.55);
    rimLight.position.set(-14, 10, -14);
    scene.add(rimLight);

    const underFillLight = new THREE.DirectionalLight('#f4ecff', 0.55);
    underFillLight.position.set(-8, -14, 8);
    scene.add(underFillLight);

    const groundGeo = new THREE.CircleGeometry(28, 48);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#eeebf7',
      roughness: 0.95,
      metalness: 0.0,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.y = -0.02;
    groundMesh.receiveShadow = !isSoftwareGl;
    scene.add(groundMesh);

    const gridHelper = new THREE.GridHelper(22, 22, '#b5a7df', '#ded7f2');
    gridHelper.position.y = 0.0;
    const gridMats = Array.isArray(gridHelper.material)
      ? gridHelper.material
      : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.52;
      m.polygonOffset = true;
      m.polygonOffsetFactor = -1;
      m.polygonOffsetUnits = -1;
    });
    scene.add(gridHelper);

    const voxelGroup = new THREE.Group();
    scene.add(voxelGroup);

    const markingGroup = new THREE.Group();
    scene.add(markingGroup);

    const rulerGroup = new THREE.Group();
    scene.add(rulerGroup);

    const frontArrowGroup = new THREE.Group();
    scene.add(frontArrowGroup);

    // Highlight beacon when user clicks a side-guide item
    const beaconGroup = new THREE.Group();
    const beaconBox = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.16, 1.16, 1.16)),
      new THREE.LineBasicMaterial({ color: '#d97706' })
    );
    const beaconFill = new THREE.Mesh(
      new THREE.BoxGeometry(1.08, 1.08, 1.08),
      new THREE.MeshBasicMaterial({
        color: '#f59e0b',
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    beaconGroup.add(beaconFill);
    beaconGroup.add(beaconBox);
    beaconGroup.visible = false;
    scene.add(beaconGroup);

    const sharedBoxGeo = new THREE.BoxGeometry(0.96, 0.96, 0.96);
    const ghostEdgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.98, 0.98, 0.98));

    const materialCache = new Map<string, THREE.MeshStandardMaterial>();
    const textureCache: THREE.Texture[] = [];

    function getMaterialForBlock(
      blockId: string,
      tone: 'focus' | 'hi' | 'std'
    ): THREE.MeshStandardMaterial {
      const key = `${blockId}__${tone}`;
      if (materialCache.has(key)) return materialCache.get(key)!;

      const def = getBlockDef(blockId);
      const pattern =
        def.category === 'Madeira'
          ? 'wood'
          : def.category === 'Pedra'
            ? 'stone'
            : def.category === 'Vidro'
              ? 'glass'
              : def.category === 'Iluminação'
                ? 'lantern'
                : blockId.includes('leaves')
                  ? 'leaves'
                  : 'solid';

      const tex = createProceduralBlockTexture(def.colorHex, def.accentHex, pattern);
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      textureCache.push(tex);

      const isFocus = tone === 'focus';
      const isHi = tone === 'hi';

      const baseOpacity = def.opacity ?? 1;
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: def.roughness,
        metalness: def.metalness ?? 0.04,
        transparent: Boolean(def.transparent),
        opacity: baseOpacity,
        depthWrite: !def.transparent,
        emissive: def.emissiveHex
          ? new THREE.Color(def.emissiveHex)
          : isFocus
            ? new THREE.Color('#f59e0b')
            : isHi
              ? new THREE.Color('#614ca9')
              : new THREE.Color('#000000'),
        emissiveIntensity: def.emissiveHex
          ? 0.48
          : isFocus
            ? 0.34
            : isHi
              ? 0.14
              : 0,
      });

      materialCache.set(key, mat);
      return mat;
    }

    const ghostFillMat = new THREE.MeshBasicMaterial({
      color: '#8e79d9',
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
    });
    const ghostLineMat = new THREE.LineBasicMaterial({
      color: '#614ca9',
      transparent: true,
      opacity: 0.85,
    });
    const focusLineMat = new THREE.LineBasicMaterial({
      color: '#f59e0b',
      transparent: true,
      opacity: 0.96,
    });

    const selectWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.04, 1.04, 1.04)),
      new THREE.LineBasicMaterial({ color: '#4c3692', linewidth: 2 })
    );
    selectWire.visible = false;
    scene.add(selectWire);

    let activeInstancedMeshes: Array<{
      mesh: THREE.InstancedMesh;
      cells: VoxelCell[];
    }> = [];
    let ghostWireObj: THREE.LineSegments | null = null;
    let focusWireObj: THREE.LineSegments | null = null;

    let modelCenter = new THREE.Vector3(0, 3, 0);
    let modelRadius = 8;

    let cachedVoxelsSource: VoxelCell[] | null = null;
    let cachedZoningMap = new Map<VoxelCell, VoxelZoning>();

    function getZoningMap(allVoxels: VoxelCell[]): Map<VoxelCell, VoxelZoning> {
      if (cachedVoxelsSource !== allVoxels) {
        cachedVoxelsSource = allVoxels;
        cachedZoningMap = computeVoxelZoningMap(allVoxels);
      }
      return cachedZoningMap;
    }

    function addLineBoxOutline(
      target: THREE.Group,
      minX: number,
      maxX: number,
      y: number,
      minZ: number,
      maxZ: number,
      colorHex: string,
      opacity = 0.9
    ) {
      const pts = [
        new THREE.Vector3(minX, y, minZ),
        new THREE.Vector3(maxX, y, minZ),
        new THREE.Vector3(maxX, y, minZ),
        new THREE.Vector3(maxX, y, maxZ),
        new THREE.Vector3(maxX, y, maxZ),
        new THREE.Vector3(minX, y, maxZ),
        new THREE.Vector3(minX, y, maxZ),
        new THREE.Vector3(minX, y, minZ),
      ];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: opacity < 1,
        opacity,
      });
      target.add(new THREE.LineSegments(geo, mat));
    }

    function addLineSegment(
      target: THREE.Group,
      x1: number,
      y1: number,
      z1: number,
      x2: number,
      y2: number,
      z2: number,
      colorHex: string,
      opacity = 0.92
    ) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x1, y1, z1),
        new THREE.Vector3(x2, y2, z2),
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: opacity < 1,
        opacity,
      });
      target.add(new THREE.LineSegments(geo, mat));
    }

    function updateCalloutBeacon() {
      const { highlightedCallout: hc } = propsRef.current;
      if (!hc) {
        beaconGroup.visible = false;
      } else {
        beaconGroup.position.set(hc.x, Math.max(0.5, hc.y - 0.5), hc.z);
        beaconGroup.visible = true;
      }
      requestRender();
    }

    function rebuildVoxels() {
      while (voxelGroup.children.length > 0) {
        voxelGroup.remove(voxelGroup.children[0]);
      }
      if (ghostWireObj) {
        ghostWireObj.geometry.dispose();
        ghostWireObj = null;
      }
      if (focusWireObj) {
        focusWireObj.geometry.dispose();
        focusWireObj = null;
      }
      disposeGroupChildren(markingGroup);
      disposeGroupChildren(rulerGroup);
      disposeGroupChildren(frontArrowGroup);
      activeInstancedMeshes = [];
      selectWire.visible = false;

      const {
        voxels: allVoxels,
        currentLayer: layer,
        activeStepIndex: stepIdx,
        isolateLayer: isolated,
        hideRoof: roofHidden,
        showHoloGuides: holo,
        buildMode: mode,
        activePart: selPart,
        activePartStage: selPartStage,
        isolatePart: partIsolated,
        partOrder: pOrder,
        showRuler: rulerOn,
        showFloorFrontArrow: floorArrowOn,
        focusedBlockId: focusBlock,
        language: lang,
      } = propsRef.current;

      const metrics = computeSpaceMetrics(allVoxels);
      const solidCells: VoxelCell[] = [];
      const ghostCells: VoxelCell[] = [];
      const zoningMap = mode === 'parts' ? getZoningMap(allVoxels) : null;
      const activePartPos = mode === 'parts' ? pOrder.indexOf(selPart) : -1;
      const nextPartId =
        mode === 'parts' && activePartPos >= 0 && activePartPos + 1 < pOrder.length
          ? pOrder[activePartPos + 1]
          : null;

      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity,
        minZ = Infinity,
        maxZ = -Infinity;

      const isMarkingMode = mode === 'parts' && selPart === 'marking';

      for (const v of allVoxels) {
        const def = getBlockDef(v.blockId);
        const skipRoof = roofHidden && def.isRoof && !(mode === 'parts' && selPart === 'roof');
        if (skipRoof) continue;

        if (v.x < minX) minX = v.x;
        if (v.x > maxX) maxX = v.x;
        if (v.y < minY) minY = v.y;
        if (v.y > maxY) maxY = v.y;
        if (v.z < minZ) minZ = v.z;
        if (v.z > maxZ) maxZ = v.z;

        if (isMarkingMode) {
          // During Phase 0 (Marcação), show faint ghost layer 1 at stage 3 if holo enabled
          if (selPartStage === 3 && holo && v.y === 1) {
            ghostCells.push(v);
          }
          continue;
        }

        if (mode === 'parts' && zoningMap) {
          const zInfo = zoningMap.get(v) ?? { partId: 'foundation' as BuildPartId, stage: 1 as PartStage };
          const vPart = zInfo.partId;
          const vStage = zInfo.stage;
          const vPartPos = pOrder.indexOf(vPart);

          if (partIsolated) {
            if (vPart === selPart) {
              if (vStage <= selPartStage) {
                solidCells.push(v);
              } else if (holo) {
                ghostCells.push(v);
              }
            } else if (holo && selPartStage === 3 && nextPartId && vPart === nextPartId && vStage === 1) {
              ghostCells.push(v);
            }
          } else {
            if (vPartPos !== -1 && activePartPos !== -1 && vPartPos < activePartPos) {
              solidCells.push(v);
            } else if (vPart === selPart) {
              if (vStage <= selPartStage) {
                solidCells.push(v);
              } else if (holo) {
                ghostCells.push(v);
              }
            } else if (holo && selPartStage === 3 && nextPartId && vPart === nextPartId && vStage === 1) {
              ghostCells.push(v);
            }
          }
        } else {
          const isVisibleLayer = isolated ? v.y === layer : v.y <= layer;
          if (isVisibleLayer) {
            solidCells.push(v);
          } else if (holo && v.y === layer + 1) {
            ghostCells.push(v);
          }
        }
      }

      // Compute camera framing center & radius
      if (isMarkingMode) {
        const cx = (metrics.terrainMinX + metrics.terrainMaxX) / 2;
        const cz = (metrics.terrainMinZ + metrics.terrainMaxZ) / 2;
        const cy = selPartStage === 3 ? Math.max(2, metrics.totalHeight * 0.42) : 1.4;
        modelCenter.set(cx, cy, cz);
        const span = Math.max(metrics.terrainWidth, metrics.terrainLength, metrics.totalHeight);
        modelRadius = Math.max(6, span * 0.8);
      } else if (allVoxels.length > 0 && minX !== Infinity) {
        const effectiveMaxY = mode === 'parts' ? maxY : Math.min(maxY, layer + 1);
        modelCenter.set(
          (minX + maxX) / 2,
          Math.max(1.5, (minY + effectiveMaxY) / 2 - 0.5),
          (minZ + maxZ) / 2
        );
        const span = Math.max(maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1);
        modelRadius = Math.max(5, span * 0.75);
      }

      // Phase 0: Render visual terrain + house footprint space marking
      if (isMarkingMode) {
        const tMinX = metrics.terrainMinX - 0.5;
        const tMaxX = metrics.terrainMaxX + 0.5;
        const tMinZ = metrics.terrainMinZ - 0.5;
        const tMaxZ = metrics.terrainMaxZ + 0.5;
        const tWidth = tMaxX - tMinX;
        const tDepth = tMaxZ - tMinZ;
        const tCx = (tMinX + tMaxX) / 2;
        const tCz = (tMinZ + tMaxZ) / 2;

        // Stage 1+: Outer Terrain Lot area
        const lotPlaneGeo = new THREE.PlaneGeometry(tWidth, tDepth);
        lotPlaneGeo.rotateX(-Math.PI / 2);
        const lotPlaneMat = new THREE.MeshBasicMaterial({
          color: '#a7f3d0',
          transparent: true,
          opacity: selPartStage === 1 ? 0.48 : 0.28,
          depthWrite: false,
        });
        const lotPlane = new THREE.Mesh(lotPlaneGeo, lotPlaneMat);
        lotPlane.position.set(tCx, 0.03, tCz);
        markingGroup.add(lotPlane);

        addLineBoxOutline(markingGroup, tMinX, tMaxX, 0.04, tMinZ, tMaxZ, '#059669', 0.95);

        const lotCorners: Array<[number, number]> = [
          [metrics.terrainMinX, metrics.terrainMinZ],
          [metrics.terrainMaxX, metrics.terrainMinZ],
          [metrics.terrainMinX, metrics.terrainMaxZ],
          [metrics.terrainMaxX, metrics.terrainMaxZ],
        ];
        lotCorners.forEach(([cx, cz]) => {
          const stake = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 0.95, 0.3),
            new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.45 })
          );
          stake.position.set(cx, 0.475, cz);
          markingGroup.add(stake);
        });

        // Stage 2+: Inner House Footprint + Front Threshold strip
        if (selPartStage >= 2) {
          const hMinX = metrics.houseMinX - 0.5;
          const hMaxX = metrics.houseMaxX + 0.5;
          const hMinZ = metrics.houseMinZ - 0.5;
          const hMaxZ = metrics.houseMaxZ + 0.5;
          const hWidth = hMaxX - hMinX;
          const hDepth = hMaxZ - hMinZ;
          const hCx = (hMinX + hMaxX) / 2;
          const hCz = (hMinZ + hMaxZ) / 2;

          const housePlaneGeo = new THREE.PlaneGeometry(hWidth, hDepth);
          housePlaneGeo.rotateX(-Math.PI / 2);
          const housePlaneMat = new THREE.MeshBasicMaterial({
            color: '#c4b5fd',
            transparent: true,
            opacity: 0.48,
            depthWrite: false,
          });
          const housePlane = new THREE.Mesh(housePlaneGeo, housePlaneMat);
          housePlane.position.set(hCx, 0.055, hCz);
          markingGroup.add(housePlane);

          addLineBoxOutline(markingGroup, hMinX, hMaxX, 0.07, hMinZ, hMaxZ, '#614ca9', 1);

          // Highlight front threshold strip along houseMaxZ
          const frontThresholdGeo = new THREE.BoxGeometry(hWidth * 0.72, 0.12, 0.26);
          const frontThresholdMat = new THREE.MeshStandardMaterial({
            color: '#f59e0b',
            emissive: new THREE.Color('#f59e0b'),
            emissiveIntensity: 0.25,
            roughness: 0.35,
          });
          const frontThreshold = new THREE.Mesh(frontThresholdGeo, frontThresholdMat);
          frontThreshold.position.set(hCx, 0.09, hMaxZ);
          markingGroup.add(frontThreshold);

          const postHeight = selPartStage === 3 ? metrics.totalHeight : 1.7;
          const houseCorners: Array<[number, number]> = [
            [metrics.houseMinX, metrics.houseMinZ],
            [metrics.houseMaxX, metrics.houseMinZ],
            [metrics.houseMinX, metrics.houseMaxZ],
            [metrics.houseMaxX, metrics.houseMaxZ],
          ];
          houseCorners.forEach(([cx, cz]) => {
            const cornerPost = new THREE.Mesh(
              new THREE.BoxGeometry(0.28, postHeight, 0.28),
              new THREE.MeshStandardMaterial({
                color: '#7c3aed',
                roughness: 0.4,
                transparent: selPartStage === 3,
                opacity: selPartStage === 3 ? 0.72 : 0.92,
              })
            );
            cornerPost.position.set(cx, postHeight / 2, cz);
            markingGroup.add(cornerPost);
          });

          // Stage 3: Top ceiling wireframe frame showing full height reservation
          if (selPartStage === 3) {
            addLineBoxOutline(
              markingGroup,
              hMinX,
              hMaxX,
              metrics.totalHeight,
              hMinZ,
              hMaxZ,
              '#7c3aed',
              0.78
            );
          }
        }
      }

      // Render solid voxels (supporting active block-type spotlight without fading built structure)
      const groups = new Map<
        string,
        { blockId: string; tone: 'focus' | 'hi' | 'std'; cells: VoxelCell[] }
      >();
      const focusOutlineCells: VoxelCell[] = [];
      const hasFocusFilter = Boolean(focusBlock) && !isMarkingMode;

      for (const c of solidCells) {
        const zInfo = mode === 'parts' && zoningMap ? zoningMap.get(c) : null;
        const inActivePhase = zInfo
          ? zInfo.partId === selPart && zInfo.stage === selPartStage
          : c.y === layer || c.stepIndex === stepIdx;
        const isStep = zInfo
          ? inActivePhase && (selPartStage < 3 || !partIsolated)
          : c.stepIndex === stepIdx;

        let tone: 'focus' | 'hi' | 'std';
        if (hasFocusFilter && inActivePhase && c.blockId === focusBlock) {
          tone = 'focus';
          focusOutlineCells.push(c);
        } else if (!hasFocusFilter && isStep) {
          tone = 'hi';
        } else {
          tone = 'std';
        }

        const gKey = `${c.blockId}__${tone}`;
        if (!groups.has(gKey)) {
          groups.set(gKey, { blockId: c.blockId, tone, cells: [] });
        }
        groups.get(gKey)!.cells.push(c);
      }

      groups.forEach((group) => {
        const mat = getMaterialForBlock(group.blockId, group.tone);
        const inst = new THREE.InstancedMesh(sharedBoxGeo, mat, group.cells.length);
        inst.castShadow = !isSoftwareGl && !mat.transparent;
        inst.receiveShadow = !isSoftwareGl;
        inst.layers.enable(1);

        group.cells.forEach((c, idx) => {
          _mat4.makeTranslation(c.x, c.y - 0.5, c.z);
          inst.setMatrixAt(idx, _mat4);
        });
        inst.instanceMatrix.needsUpdate = true;
        inst.computeBoundingSphere();
        voxelGroup.add(inst);
        activeInstancedMeshes.push({ mesh: inst, cells: group.cells });
      });

      // Crisp amber outline around spotlighted block type in active stage
      if (focusOutlineCells.length > 0) {
        const h = 0.495;
        const fPositions = new Float32Array(focusOutlineCells.length * 24 * 3);
        let fPtr = 0;
        for (const c of focusOutlineCells) {
          const cx = c.x;
          const cy = c.y - 0.5;
          const cz = c.z;
          const x0 = cx - h,
            x1 = cx + h;
          const y0 = cy - h,
            y1 = cy + h;
          const z0 = cz - h,
            z1 = cz + h;
          const edges = [
            x0, y0, z0, x1, y0, z0,
            x1, y0, z0, x1, y0, z1,
            x1, y0, z1, x0, y0, z1,
            x0, y0, z1, x0, y0, z0,
            x0, y1, z0, x1, y1, z0,
            x1, y1, z0, x1, y1, z1,
            x1, y1, z1, x0, y1, z1,
            x0, y1, z1, x0, y1, z0,
            x0, y0, z0, x0, y1, z0,
            x1, y0, z0, x1, y1, z0,
            x1, y0, z1, x1, y1, z1,
            x0, y0, z1, x0, y1, z1,
          ];
          fPositions.set(edges, fPtr);
          fPtr += 72;
        }
        const fGeo = new THREE.BufferGeometry();
        fGeo.setAttribute('position', new THREE.BufferAttribute(fPositions, 3));
        focusWireObj = new THREE.LineSegments(fGeo, focusLineMat);
        voxelGroup.add(focusWireObj);
      }

      // Render hollow wireframe continuation squares for next step ("Próximo passo")
      if (ghostCells.length > 0) {
        const gMesh = new THREE.InstancedMesh(sharedBoxGeo, ghostFillMat, ghostCells.length);
        const h = 0.485;
        const wirePositions = new Float32Array(ghostCells.length * 24 * 3);
        let ptr = 0;

        ghostCells.forEach((c, idx) => {
          const cx = c.x;
          const cy = c.y - 0.5;
          const cz = c.z;
          _mat4.makeTranslation(cx, cy, cz);
          gMesh.setMatrixAt(idx, _mat4);

          const x0 = cx - h,
            x1 = cx + h;
          const y0 = cy - h,
            y1 = cy + h;
          const z0 = cz - h,
            z1 = cz + h;

          // 12 edges of hollow voxel box
          const edges = [
            x0, y0, z0, x1, y0, z0,
            x1, y0, z0, x1, y0, z1,
            x1, y0, z1, x0, y0, z1,
            x0, y0, z1, x0, y0, z0,
            x0, y1, z0, x1, y1, z0,
            x1, y1, z0, x1, y1, z1,
            x1, y1, z1, x0, y1, z1,
            x0, y1, z1, x0, y1, z0,
            x0, y0, z0, x0, y1, z0,
            x1, y0, z0, x1, y1, z0,
            x1, y0, z1, x1, y1, z1,
            x0, y0, z1, x0, y1, z1,
          ];
          wirePositions.set(edges, ptr);
          ptr += 72;
        });

        gMesh.instanceMatrix.needsUpdate = true;
        gMesh.computeBoundingSphere();
        voxelGroup.add(gMesh);

        const wireGeo = new THREE.BufferGeometry();
        wireGeo.setAttribute('position', new THREE.BufferAttribute(wirePositions, 3));
        ghostWireObj = new THREE.LineSegments(wireGeo, ghostLineMat);
        voxelGroup.add(ghostWireObj);
      }

      // Render 3D Floor "Frente" Arrow outside the terrain (only during the initial Marking step)
      if (floorArrowOn && isMarkingMode) {
        const houseCenterX = (metrics.houseMinX + metrics.houseMaxX) / 2;
        const arrowZ = metrics.terrainMaxZ + 1.55;

        const arrowShape = new THREE.Shape();
        arrowShape.moveTo(0, 0.72);
        arrowShape.lineTo(0.66, -0.1);
        arrowShape.lineTo(0.25, -0.1);
        arrowShape.lineTo(0.25, -0.68);
        arrowShape.lineTo(-0.25, -0.68);
        arrowShape.lineTo(-0.25, -0.1);
        arrowShape.lineTo(-0.66, -0.1);
        arrowShape.closePath();

        const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, {
          depth: 0.1,
          bevelEnabled: false,
        });
        arrowGeo.rotateX(-Math.PI / 2);

        const arrowMat = new THREE.MeshStandardMaterial({
          color: '#f59e0b',
          emissive: new THREE.Color('#d97706'),
          emissiveIntensity: 0.22,
          roughness: 0.35,
        });
        const arrowMesh = new THREE.Mesh(arrowGeo, arrowMat);
        arrowMesh.position.set(houseCenterX, 0.02, arrowZ);
        frontArrowGroup.add(arrowMesh);

        hudAnchorsRef.current.floorFront = {
          wx: houseCenterX,
          wy: 0.25,
          wz: arrowZ + 0.95,
        };
      } else {
        hudAnchorsRef.current.floorFront = null;
      }

      // Render ground rulers ONLY in the initial Marking step, and anchor the vertical stack count right beside the active column
      if (rulerOn) {
        if (isMarkingMode) {
          let rMinX = metrics.houseMinX;
          let rMaxX = metrics.houseMaxX;
          let rMinZ = metrics.houseMinZ;
          let rMaxZ = metrics.houseMaxZ;
          let curMaxY = 1;

          if (selPartStage === 1) {
            rMinX = metrics.terrainMinX;
            rMaxX = metrics.terrainMaxX;
            rMinZ = metrics.terrainMinZ;
            rMaxZ = metrics.terrainMaxZ;
            curMaxY = 1;
          } else if (selPartStage === 2) {
            rMinX = metrics.houseMinX;
            rMaxX = metrics.houseMaxX;
            rMinZ = metrics.houseMinZ;
            rMaxZ = metrics.houseMaxZ;
            curMaxY = 2;
          } else {
            rMinX = metrics.terrainMinX;
            rMaxX = metrics.terrainMaxX;
            rMinZ = metrics.terrainMinZ;
            rMaxZ = metrics.terrainMaxZ;
            curMaxY = metrics.totalHeight;
          }

          const x0 = rMinX - 0.5;
          const x1 = rMaxX + 0.5;
          const z0 = rMinZ - 0.5;
          const z1 = rMaxZ + 0.5;

          const wCount = Math.max(1, Math.round(x1 - x0));
          const dCount = Math.max(1, Math.round(z1 - z0));
          const yStackCount = Math.max(1, Math.round(curMaxY));

          const xBarZ = z1 + 0.72;
          const zBarX = x1 + 0.72;

          // X Axis Gradative 1-Block Scale Bar (Width — Marking step only)
          const segXGeo = new THREE.BoxGeometry(0.94, 0.06, 0.14);
          const matXDark = new THREE.MeshBasicMaterial({ color: '#614ca9' });
          const matXLight = new THREE.MeshBasicMaterial({ color: '#b9a8f5' });
          for (let i = 0; i < wCount; i++) {
            const seg = new THREE.Mesh(segXGeo, i % 2 === 0 ? matXDark : matXLight);
            seg.position.set(x0 + i + 0.5, 0.04, xBarZ);
            rulerGroup.add(seg);
            addLineSegment(rulerGroup, x0 + i, 0.08, xBarZ - 0.16, x0 + i, 0.08, xBarZ + 0.16, '#4c3692', 0.95);
          }
          addLineSegment(rulerGroup, x1, 0.08, xBarZ - 0.16, x1, 0.08, xBarZ + 0.16, '#4c3692', 0.95);

          // Z Axis Gradative 1-Block Scale Bar (Depth — Marking step only)
          const segZGeo = new THREE.BoxGeometry(0.14, 0.06, 0.94);
          const matZDark = new THREE.MeshBasicMaterial({ color: '#0f766e' });
          const matZLight = new THREE.MeshBasicMaterial({ color: '#6ee7b7' });
          for (let i = 0; i < dCount; i++) {
            const seg = new THREE.Mesh(segZGeo, i % 2 === 0 ? matZDark : matZLight);
            seg.position.set(zBarX, 0.04, z0 + i + 0.5);
            rulerGroup.add(seg);
            addLineSegment(rulerGroup, zBarX - 0.16, 0.08, z0 + i, zBarX + 0.16, 0.08, z0 + i, '#0f766e', 0.95);
          }
          addLineSegment(rulerGroup, zBarX - 0.16, 0.08, z1, zBarX + 0.16, 0.08, z1, '#0f766e', 0.95);

          // Y Axis height marker for Stage 3 height reservation during Marking
          if (selPartStage === 3) {
            const segYGeo = new THREE.BoxGeometry(0.12, 0.94, 0.12);
            const matYDark = new THREE.MeshBasicMaterial({ color: '#d97706' });
            const matYLight = new THREE.MeshBasicMaterial({ color: '#fcd34d' });
            for (let yIdx = 0; yIdx < yStackCount; yIdx++) {
              const seg = new THREE.Mesh(segYGeo, yIdx % 2 === 0 ? matYDark : matYLight);
              seg.position.set(zBarX, yIdx + 0.5, xBarZ);
              rulerGroup.add(seg);
            }
            const hUnitWord = lang === 'pt' ? (yStackCount === 1 ? 'bloco' : 'blocos') : yStackCount === 1 ? 'block' : 'blocks';
            hudAnchorsRef.current.rulerY = {
              wx: zBarX + 0.28,
              wy: yStackCount / 2,
              wz: xBarZ + 0.28,
              label: `↑ ${yStackCount} ${hUnitWord}`,
            };
          } else {
            hudAnchorsRef.current.rulerY = null;
          }

          const unitWord = lang === 'pt' ? (wCount === 1 ? 'bloco' : 'blocos') : wCount === 1 ? 'block' : 'blocks';
          const dUnitWord = lang === 'pt' ? (dCount === 1 ? 'bloco' : 'blocos') : dCount === 1 ? 'block' : 'blocks';

          hudAnchorsRef.current.rulerX = {
            wx: (x0 + x1) / 2,
            wy: 0.2,
            wz: xBarZ + 0.35,
            label: `↔ ${wCount} ${unitWord}`,
          };
          hudAnchorsRef.current.rulerZ = {
            wx: zBarX + 0.35,
            wy: 0.2,
            wz: (z0 + z1) / 2,
            label: `↕ ${dCount} ${dUnitWord}`,
          };
        } else {
          // Outside the Marking step: hide floor bars completely and show stack height directly beside the active block column
          hudAnchorsRef.current.rulerX = null;
          hudAnchorsRef.current.rulerZ = null;

          const activePhaseCells = solidCells.filter((c) => {
            const zInfo = mode === 'parts' && zoningMap ? zoningMap.get(c) : null;
            return zInfo
              ? zInfo.partId === selPart && zInfo.stage === selPartStage
              : c.y === layer || c.stepIndex === stepIdx;
          });
          const focusedPhaseCells =
            hasFocusFilter
              ? activePhaseCells.filter((c) => c.blockId === focusBlock)
              : [];
          const targetCells = focusedPhaseCells.length > 0 ? focusedPhaseCells : activePhaseCells;

          if (targetCells.length > 0) {
            const occupied = new Set<string>();
            for (const c of solidCells) {
              occupied.add(`${c.x},${c.y},${c.z}`);
            }

            const columns = new Map<string, { x: number; z: number; ys: number[] }>();
            for (const c of targetCells) {
              const key = `${c.x},${c.z}`;
              if (!columns.has(key)) columns.set(key, { x: c.x, z: c.z, ys: [] });
              columns.get(key)!.ys.push(c.y);
            }

            let bestCol: { x: number; z: number; minY: number; maxY: number; count: number } | null = null;
            columns.forEach((col) => {
              const minY = Math.min(...col.ys);
              const maxY = Math.max(...col.ys);
              const count = col.ys.length;
              if (
                !bestCol ||
                count > bestCol.count ||
                (count === bestCol.count && (col.z > bestCol.z || (col.z === bestCol.z && col.x > bestCol.x)))
              ) {
                bestCol = { x: col.x, z: col.z, minY, maxY, count };
              }
            });

            if (bestCol) {
              const { x: cx, z: cz, minY, maxY, count } = bestCol;
              const yMid = Math.round((minY + maxY) / 2);
              const dirs: Array<[number, number]> = [
                [1, 0],
                [0, 1],
                [-1, 0],
                [0, -1],
              ];
              let offX = 1;
              let offZ = 0;
              for (const [dx, dz] of dirs) {
                if (!occupied.has(`${cx + dx},${yMid},${cz + dz}`)) {
                  offX = dx;
                  offZ = dz;
                  break;
                }
              }

              const barX = cx + offX * 0.64;
              const barZ = cz + offZ * 0.64;
              const segYGeo = new THREE.BoxGeometry(0.09, 0.9, 0.09);
              const matYDark = new THREE.MeshBasicMaterial({ color: '#d97706' });
              const matYLight = new THREE.MeshBasicMaterial({ color: '#fcd34d' });
              const yStart = Math.max(0, minY - 1);
              const stackSpan = Math.max(1, maxY - yStart);

              for (let idx = 0; idx < stackSpan; idx++) {
                const seg = new THREE.Mesh(segYGeo, idx % 2 === 0 ? matYDark : matYLight);
                seg.position.set(barX, yStart + idx + 0.5, barZ);
                rulerGroup.add(seg);
              }

              const tickDx = offZ !== 0 ? 0.14 : 0;
              const tickDz = offX !== 0 ? 0.14 : 0;
              addLineSegment(rulerGroup, barX - tickDx, yStart, barZ - tickDz, barX + tickDx, yStart, barZ + tickDz, '#b45309', 0.95);
              addLineSegment(rulerGroup, barX - tickDx, maxY, barZ - tickDz, barX + tickDx, maxY, barZ + tickDz, '#b45309', 0.95);

              const hUnitWord = lang === 'pt' ? (count === 1 ? 'bloco' : 'blocos') : count === 1 ? 'block' : 'blocks';
              hudAnchorsRef.current.rulerY = {
                wx: cx + offX * 0.95,
                wy: (yStart + maxY) / 2,
                wz: cz + offZ * 0.95,
                label: `↑ ${count} ${hUnitWord}`,
              };
            } else {
              hudAnchorsRef.current.rulerY = null;
            }
          } else {
            hudAnchorsRef.current.rulerY = null;
          }
        }
      } else {
        hudAnchorsRef.current.rulerX = null;
        hudAnchorsRef.current.rulerZ = null;
        hudAnchorsRef.current.rulerY = null;
      }

      updateCalloutBeacon();
      requestRender();
    }

    let transitionActive = false;

    function computePresetTargets(preset: CameraPreset) {
      const dist = modelRadius * 1.95;
      _targetLook.copy(modelCenter);
      if (preset === 'isometric') {
        _targetPos.set(
          modelCenter.x + dist * 0.72,
          modelCenter.y + dist * 0.58,
          modelCenter.z + dist * 0.72
        );
      } else if (preset === 'front' || preset === 'south') {
        _targetPos.set(modelCenter.x, modelCenter.y + dist * 0.28, modelCenter.z + dist * 1.05);
      } else if (preset === 'north') {
        _targetPos.set(modelCenter.x, modelCenter.y + dist * 0.28, modelCenter.z - dist * 1.05);
      } else if (preset === 'east') {
        _targetPos.set(modelCenter.x + dist * 1.05, modelCenter.y + dist * 0.28, modelCenter.z);
      } else if (preset === 'west') {
        _targetPos.set(modelCenter.x - dist * 1.05, modelCenter.y + dist * 0.28, modelCenter.z);
      } else if (preset === 'bottom') {
        _targetPos.set(
          modelCenter.x + dist * 0.24,
          modelCenter.y - dist * 1.15,
          modelCenter.z + dist * 0.32
        );
      } else {
        _targetPos.set(modelCenter.x, modelCenter.y + dist * 1.25, modelCenter.z + 0.01);
      }
    }

    function applyCameraPreset(preset: CameraPreset) {
      computePresetTargets(preset);
      transitionActive = true;
      requestRender();
    }

    function zoomBy(factor: number) {
      transitionActive = false;
      _vec3.copy(camera.position).sub(controls.target);
      const nextLen = THREE.MathUtils.clamp(_vec3.length() * factor, controls.minDistance, controls.maxDistance);
      _vec3.setLength(nextLen);
      camera.position.copy(controls.target).add(_vec3);
      controls.update();
      requestRender();
    }

    function setAutoRotate(val: boolean) {
      controls.autoRotate = val;
      if (val) startContinuousLoop();
      else requestRender();
    }

    function setInteractionMode(mode: 'orbit' | 'pan') {
      if (mode === 'pan') {
        controls.mouseButtons = {
          LEFT: THREE.MOUSE.PAN,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.ROTATE,
        };
        controls.touches = {
          ONE: THREE.TOUCH.PAN,
          TWO: THREE.TOUCH.DOLLY_ROTATE,
        };
        canvas.style.cursor = 'move';
      } else {
        controls.mouseButtons = {
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.PAN,
          RIGHT: THREE.MOUSE.PAN,
        };
        controls.touches = {
          ONE: THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_PAN,
        };
        canvas.style.cursor = 'grab';
      }
    }

    controls.addEventListener('start', () => {
      transitionActive = false;
    });
    controls.addEventListener('change', () => {
      const below = camera.position.y < 0.08;
      groundMesh.visible = !below;
      gridMats.forEach((m) => {
        m.opacity = below ? 0.16 : 0.52;
      });
      requestRender();
    });

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - downPos.x;
      const dy = e.clientY - downPos.y;
      if (Math.hypot(dx, dy) > 6) return;

      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const meshes = activeInstancedMeshes.map((m) => m.mesh);
      const hits = raycaster.intersectObjects(meshes, false);

      if (hits.length > 0 && hits[0].instanceId !== undefined) {
        const hitMesh = hits[0].object as THREE.InstancedMesh;
        const entry = activeInstancedMeshes.find((m) => m.mesh === hitMesh);
        const cell = entry?.cells[hits[0].instanceId];
        if (cell) {
          selectWire.position.set(cell.x, cell.y - 0.5, cell.z);
          selectWire.visible = true;
          const def = getBlockDef(cell.blockId);
          propsRef.current.onSelectVoxel?.({
            x: cell.x,
            y: cell.y,
            z: cell.z,
            blockId: cell.blockId,
            name: propsRef.current.language === 'pt' ? def.namePt : def.nameEn,
          });
          requestRender();
          return;
        }
      }
      selectWire.visible = false;
      propsRef.current.onSelectVoxel?.(null);
      requestRender();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let continuousActive = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepFrame(delta: number) {
      if (transitionActive) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 7, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 7, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 7, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 7, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 7, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 7, delta);

        if (
          camera.position.distanceTo(_targetPos) < 0.05 &&
          controls.target.distanceTo(_targetLook) < 0.05
        ) {
          camera.position.copy(_targetPos);
          controls.target.copy(_targetLook);
          transitionActive = false;
        }
      }
      controls.update();
    }

    function projectOverlayNode(
      el: HTMLDivElement | null,
      anchor: { wx: number; wy: number; wz: number; label?: string } | null,
      cw: number,
      ch: number
    ) {
      if (!el) return;
      if (!anchor) {
        el.style.opacity = '0';
        return;
      }
      _projVec.set(anchor.wx, anchor.wy, anchor.wz).project(camera);
      const inFront = _projVec.z >= -1 && _projVec.z <= 1;
      const px = (_projVec.x * 0.5 + 0.5) * cw;
      const py = (-_projVec.y * 0.5 + 0.5) * ch;
      const visible = inFront && px >= 28 && px <= cw - 28 && py >= 24 && py <= ch - 18;
      if (visible) {
        if (anchor.label !== undefined && el.textContent !== anchor.label) {
          el.textContent = anchor.label;
        }
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = '1';
      } else {
        el.style.opacity = '0';
      }
    }

    function updateHudOverlays() {
      if (!container) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw <= 0 || ch <= 0) return;

      // 1. Live rotating compass synced with camera orbit azimuth
      if (propsRef.current.showCompass && compassRingRef.current) {
        const azimuthRad = Math.atan2(
          camera.position.x - controls.target.x,
          camera.position.z - controls.target.z
        );
        const angleDeg = (azimuthRad * 180) / Math.PI;
        compassRingRef.current.style.transform = `rotate(${angleDeg.toFixed(1)}deg)`;
        compassLabelRefs.current.forEach((lbl) => {
          if (lbl) lbl.style.transform = `rotate(${(-angleDeg).toFixed(1)}deg)`;
        });
      }

      // 2. Outer 3D ruler badges & floor Front badge
      const anchors = hudAnchorsRef.current;
      projectOverlayNode(rulerXRef.current, anchors.rulerX, cw, ch);
      projectOverlayNode(rulerZRef.current, anchors.rulerZ, cw, ch);
      projectOverlayNode(rulerYRef.current, anchors.rulerY, cw, ch);
      projectOverlayNode(floorFrontBadgeRef.current, anchors.floorFront, cw, ch);
    }

    function requestRender() {
      if (continuousActive) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const delta = Math.min(clock.getDelta(), 0.05);
        stepFrame(delta);
        renderer.render(scene, camera);
        updateHudOverlays();
        const done = () => {
          renderBusy = false;
          if (renderDirty || transitionActive) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    function tickContinuous() {
      if (!controls.autoRotate && !transitionActive) {
        continuousActive = false;
        return;
      }
      const delta = Math.min(clock.getDelta(), 0.05);
      stepFrame(delta);
      renderer.render(scene, camera);
      updateHudOverlays();
      if (isSoftwareGl) {
        afterDraw(tickContinuous);
      } else {
        frameId = requestAnimationFrame(tickContinuous);
      }
    }

    function startContinuousLoop() {
      if (continuousActive) return;
      continuousActive = true;
      clock.getDelta();
      if (isSoftwareGl) {
        afterDraw(tickContinuous);
      } else {
        frameId = requestAnimationFrame(tickContinuous);
      }
    }

    rebuildVoxels();
    computePresetTargets(propsRef.current.cameraPreset);
    camera.position.copy(_targetPos);
    controls.target.copy(_targetLook);
    controls.update();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 220);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    sceneApiRef.current = {
      rebuildVoxels,
      updateCalloutBeacon,
      applyCameraPreset,
      zoomBy,
      setAutoRotate,
      setInteractionMode,
      requestRender,
    };

    return () => {
      continuousActive = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (ghostWireObj) {
        ghostWireObj.geometry.dispose();
        ghostWireObj = null;
      }
      if (focusWireObj) {
        focusWireObj.geometry.dispose();
        focusWireObj = null;
      }
      disposeGroupChildren(markingGroup);
      disposeGroupChildren(rulerGroup);
      disposeGroupChildren(frontArrowGroup);
      beaconBox.geometry.dispose();
      (beaconBox.material as THREE.Material).dispose();
      beaconFill.geometry.dispose();
      (beaconFill.material as THREE.Material).dispose();
      controls.dispose();
      sharedBoxGeo.dispose();
      ghostEdgeGeo.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      ghostFillMat.dispose();
      ghostLineMat.dispose();
      focusLineMat.dispose();
      envTexture.dispose();
      materialCache.forEach((m) => m.dispose());
      textureCache.forEach((t) => t.dispose());
      renderer.dispose();
      sceneApiRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneApiRef.current?.rebuildVoxels();
  }, [
    voxels,
    currentLayer,
    activeStepIndex,
    isolateLayer,
    hideRoof,
    showHoloGuides,
    buildMode,
    activePart,
    activePartStage,
    isolatePart,
    partOrder,
    showRuler,
    showFloorFrontArrow,
    focusedBlockId,
    language,
  ]);

  useEffect(() => {
    sceneApiRef.current?.updateCalloutBeacon();
  }, [highlightedCallout]);

  useEffect(() => {
    sceneApiRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    sceneApiRef.current?.setInteractionMode(interactionMode);
  }, [interactionMode]);

  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    if (cameraActionTick.type === 'zoomIn') api.zoomBy(0.82);
    else if (cameraActionTick.type === 'zoomOut') api.zoomBy(1.22);
    else if (cameraActionTick.type === 'center') api.applyCameraPreset(cameraPreset);
    else if (cameraActionTick.type === 'preset') api.applyCameraPreset(cameraPreset);
  }, [cameraActionTick, cameraPreset]);

  const tW = UI_COPY[language].workspace;

  if (webglError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-primary-fixed/40 via-surface-container-low to-secondary-fixed/30 text-on-surface p-6 text-center ${className}`}
      >
        <div className="w-16 h-16 rounded-full bg-primary-fixed flex items-center justify-center text-primary mb-3">
          <MaterialIcon name="view_in_ar" filled size={32} />
        </div>
        <p className="font-headline-sm font-bold text-on-surface">
          {language === 'pt'
            ? 'Prévia 3D em modo simplificado'
            : '3D Preview in simplified mode'}
        </p>
        <p className="text-sm text-on-surface-variant max-w-sm mt-1">
          {language === 'pt'
            ? 'Seu navegador suspendeu o contexto WebGL. Recarregue ou alterne a camada para continuar.'
            : 'Your browser suspended the WebGL context. Reload or switch layers to continue.'}
        </p>
      </div>
    );
  }

  return (
    <div className={`w-full h-full relative overflow-hidden ${className}`}>
      <div ref={mountRef} className="w-full h-full" />

      {/* Outer 3D Ruler Dimension Labels & Floor Front Indicator (strictly outside model blocks) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {showRuler && (
          <>
            <div
              ref={rulerXRef}
              style={{ opacity: 0, left: 0, top: 0 }}
              className="absolute px-2.5 py-0.5 rounded-full bg-primary text-on-primary text-[11px] font-mono font-bold shadow-md whitespace-nowrap"
            />
            <div
              ref={rulerZRef}
              style={{ opacity: 0, left: 0, top: 0 }}
              className="absolute px-2.5 py-0.5 rounded-full bg-emerald-700 text-white text-[11px] font-mono font-bold shadow-md whitespace-nowrap"
            />
            <div
              ref={rulerYRef}
              style={{ opacity: 0, left: 0, top: 0 }}
              className="absolute px-2.5 py-0.5 rounded-full bg-amber-600 text-white text-[11px] font-mono font-bold shadow-md whitespace-nowrap"
            />
          </>
        )}

        {showFloorFrontArrow && (
          <div
            ref={floorFrontBadgeRef}
            style={{ opacity: 0, left: 0, top: 0 }}
            className="absolute px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed border border-tertiary/45 text-[10px] font-extrabold uppercase tracking-wider shadow-sm whitespace-nowrap"
          >
            ▲ {tW.compassFront}
          </div>
        )}
      </div>

      {/* Live Rotating Compass Rose (Bottom-right corner, tracks orbit camera) */}
      {showCompass && (
        <div
          className="pointer-events-none absolute bottom-3 right-3 md:bottom-5 md:right-5 z-20 flex flex-col items-center gap-1"
          aria-label={`${tW.compassFront} / ${tW.compassBack}`}
        >
          <div className="w-[74px] h-[74px] rounded-full bg-surface-container-lowest/95 border border-outline-variant/35 ambient-shadow relative flex items-center justify-center">
            <div
              ref={compassRingRef}
              className="absolute inset-0 transition-transform duration-75 will-change-transform"
            >
              {/* Back (-Z) at 12 o'clock when camera faces Front */}
              <span
                ref={(el) => {
                  compassLabelRefs.current[0] = el;
                }}
                className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-bold text-on-surface-variant leading-none"
              >
                {tW.compassBack}
              </span>
              {/* Front (+Z) at 6 o'clock when camera faces Front */}
              <span
                ref={(el) => {
                  compassLabelRefs.current[1] = el;
                }}
                className="absolute bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[9px] font-extrabold leading-none border border-tertiary/40"
              >
                {tW.compassFront}
              </span>
              {/* Left (-X) at 9 o'clock */}
              <span
                ref={(el) => {
                  compassLabelRefs.current[2] = el;
                }}
                className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[9px] font-bold text-on-surface-variant leading-none"
              >
                {tW.compassLeft}
              </span>
              {/* Right (+X) at 3 o'clock */}
              <span
                ref={(el) => {
                  compassLabelRefs.current[3] = el;
                }}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[9px] font-bold text-on-surface-variant leading-none"
              >
                {tW.compassRight}
              </span>
            </div>
            <div className="w-5 h-5 rounded-full bg-primary-fixed text-primary flex items-center justify-center">
              <MaterialIcon name="explore" size={14} />
            </div>
          </div>
          <span className="hidden sm:inline px-2 py-0.5 rounded-full bg-surface-container-lowest/95 border border-outline-variant/25 text-[9px] font-mono font-bold text-on-surface-variant">
            {spaceMetrics.houseWidth}×{spaceMetrics.houseLength}×{spaceMetrics.totalHeight}
          </span>
        </div>
      )}
    </div>
  );
};
