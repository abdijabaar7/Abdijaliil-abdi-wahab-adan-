import type { AnatomyRegionKey } from "@/messages";

export interface AnatomyRegionNode {
  key: AnatomyRegionKey;
  /** Hotspots positioned relative to the fallback reference skeleton image */
  hotspot: { top: string; left: string };
  /** Calibrated 3D coordinates matching public/models/human-skeleton-v1.glb (bounds Y: -0.94..+0.95) */
  target3D: [number, number, number];
  /** Camera position when focusing this joint */
  camera3D: [number, number, number];
  /** Fallback visual zoom & pan offsets */
  fallbackRig: { scale: number; tx: number; ty: number };
  /** Candidate mesh name substrings for multi-mesh GLB assets */
  meshMatchTokens: string[];
}

export const ANATOMY_CAMERA_PRESETS = {
  anterior: {
    position: [0, 0.04, 2.95] as [number, number, number],
    target: [0, 0.0, 0] as [number, number, number],
  },
  posterior: {
    position: [0, 0.04, -2.95] as [number, number, number],
    target: [0, 0.0, 0] as [number, number, number],
  },
};

export const ANATOMY_REGIONS_ORDER: AnatomyRegionKey[] = [
  "Spine",
  "Shoulder",
  "Elbow",
  "Wrist",
  "Hip",
  "Knee",
  "Ankle",
  "Foot",
];

export const ANATOMY_REGION_CONFIG: Record<AnatomyRegionKey, AnatomyRegionNode> = {
  Spine: {
    key: "Spine",
    hotspot: { top: "34%", left: "50%" },
    target3D: [0.0, 0.22, 0.0],
    camera3D: [0.0, 0.22, 1.35],
    fallbackRig: { scale: 1.12, tx: 0, ty: 12 },
    meshMatchTokens: ["spine", "vertebra", "cervical", "lumbar", "thoracic"],
  },
  Shoulder: {
    key: "Shoulder",
    hotspot: { top: "24%", left: "36%" },
    target3D: [-0.17, 0.44, 0.0],
    camera3D: [-0.28, 0.44, 1.2],
    fallbackRig: { scale: 1.18, tx: 10, ty: 18 },
    meshMatchTokens: ["shoulder", "clavicle", "scapula", "humerus"],
  },
  Elbow: {
    key: "Elbow",
    hotspot: { top: "38%", left: "30%" },
    target3D: [-0.21, 0.14, 0.0],
    camera3D: [-0.34, 0.14, 1.15],
    fallbackRig: { scale: 1.2, tx: 14, ty: 8 },
    meshMatchTokens: ["elbow", "ulna", "radius"],
  },
  Wrist: {
    key: "Wrist",
    hotspot: { top: "49%", left: "26%" },
    target3D: [-0.23, -0.1, 0.0],
    camera3D: [-0.36, -0.1, 1.05],
    fallbackRig: { scale: 1.22, tx: 16, ty: 0 },
    meshMatchTokens: ["wrist", "carpal", "hand", "metacarpal"],
  },
  Hip: {
    key: "Hip",
    hotspot: { top: "52%", left: "42%" },
    target3D: [-0.1, -0.02, 0.0],
    camera3D: [-0.16, -0.02, 1.25],
    fallbackRig: { scale: 1.15, tx: 6, ty: -4 },
    meshMatchTokens: ["hip", "pelvis", "femur", "acetabulum", "sacrum"],
  },
  Knee: {
    key: "Knee",
    hotspot: { top: "70%", left: "44%" },
    target3D: [0.09, -0.42, 0.0],
    camera3D: [0.16, -0.42, 1.2],
    fallbackRig: { scale: 1.2, tx: 4, ty: -16 },
    meshMatchTokens: ["knee", "patella", "tibia", "fibula", "meniscus"],
  },
  Ankle: {
    key: "Ankle",
    hotspot: { top: "86%", left: "45%" },
    target3D: [0.09, -0.78, 0.0],
    camera3D: [0.14, -0.78, 1.05],
    fallbackRig: { scale: 1.25, tx: 4, ty: -24 },
    meshMatchTokens: ["ankle", "talus", "malleolus"],
  },
  Foot: {
    key: "Foot",
    hotspot: { top: "92%", left: "44%" },
    target3D: [0.09, -0.88, 0.04],
    camera3D: [0.15, -0.88, 1.0],
    fallbackRig: { scale: 1.25, tx: 4, ty: -28 },
    meshMatchTokens: ["foot", "calcaneus", "tarsal", "metatarsal", "arch"],
  },
};

/**
 * Maps multi-mesh GLB/GLTF node names to our 8 documented orthopaedic regions.
 */
export function matchMeshNameToRegion(meshName: string): AnatomyRegionKey | null {
  const normalized = meshName.toLowerCase();
  for (const region of ANATOMY_REGIONS_ORDER) {
    const tokens = ANATOMY_REGION_CONFIG[region].meshMatchTokens;
    if (tokens.some((t) => normalized.includes(t))) {
      return region;
    }
  }
  return null;
}

/**
 * Maps a 3D raycast hit point on the unified skeleton mesh to the nearest orthopaedic region.
 */
export function findNearestRegionForPoint(point: {
  x: number;
  y: number;
  z: number;
}): AnatomyRegionKey {
  let bestRegion: AnatomyRegionKey = "Knee";
  let bestDistSq = Infinity;

  for (const region of ANATOMY_REGIONS_ORDER) {
    const [tx, ty, tz] = ANATOMY_REGION_CONFIG[region].target3D;
    const dx = point.x - tx;
    const dy = point.y - ty;
    const dz = point.z - tz;
    const distSq = dx * dx + dy * dy + dz * dz;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      bestRegion = region;
    }
  }

  return bestRegion;
}
