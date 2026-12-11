"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { AnatomyRegionKey } from "@/messages";
import {
  ANATOMY_CAMERA_PRESETS,
  ANATOMY_REGION_CONFIG,
  matchMeshNameToRegion,
} from "./anatomy-data";

export interface SkeletonCanvasProps {
  modelUrl: string;
  selectedRegion: AnatomyRegionKey;
  viewPreset: "anterior" | "posterior";
  zoomFactor: number;
  orbitAngleDeg: number;
  onSelectRegion: (region: AnatomyRegionKey) => void;
  onLoadError: () => void;
}

function SkeletonModel({
  modelUrl,
  selectedRegion,
  onSelectRegion,
}: {
  modelUrl: string;
  selectedRegion: AnatomyRegionKey;
  onSelectRegion: (region: AnatomyRegionKey) => void;
}) {
  const gltf = useGLTF(modelUrl);
  const clonedScene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  useEffect(() => {
    clonedScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const matched = matchMeshNameToRegion(mesh.name || "");
        const material = (mesh.material as THREE.MeshStandardMaterial)?.clone();
        if (material && "emissive" in material) {
          if (matched === selectedRegion) {
            material.emissive = new THREE.Color("#1EA1A0");
            material.emissiveIntensity = 0.65;
          } else {
            material.emissive = new THREE.Color("#000000");
            material.emissiveIntensity = 0;
          }
          mesh.material = material;
        }
      }
    });
  }, [clonedScene, selectedRegion]);

  function handlePointerDown(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation();
    const matched = matchMeshNameToRegion(event.object.name || "");
    if (matched) {
      onSelectRegion(matched);
    }
  }

  return <primitive object={clonedScene} onPointerDown={handlePointerDown} />;
}

function CameraRig({
  selectedRegion,
  viewPreset,
  zoomFactor,
  orbitAngleDeg,
}: {
  selectedRegion: AnatomyRegionKey;
  viewPreset: "anterior" | "posterior";
  zoomFactor: number;
  orbitAngleDeg: number;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...ANATOMY_CAMERA_PRESETS.anterior.position));
  const desiredTarget = useRef(new THREE.Vector3(...ANATOMY_CAMERA_PRESETS.anterior.target));

  useEffect(() => {
    const region = ANATOMY_REGION_CONFIG[selectedRegion];
    const basePreset = ANATOMY_CAMERA_PRESETS[viewPreset];
    const rad = (orbitAngleDeg * Math.PI) / 180;
    const baseDist = Math.max(0.9, 2.4 / Math.max(0.8, zoomFactor));

    const targetY = region ? region.target3D[1] : basePreset.target[1];
    const targetX = region ? region.target3D[0] : basePreset.target[0];
    const targetZ = region ? region.target3D[2] : basePreset.target[2];

    const zDir = viewPreset === "posterior" ? -1 : 1;
    const x = Math.sin(rad) * baseDist;
    const z = Math.cos(rad) * baseDist * zDir;

    desiredPos.current.set(x, targetY, z);
    desiredTarget.current.set(targetX, targetY, targetZ);
  }, [selectedRegion, viewPreset, zoomFactor, orbitAngleDeg]);

  useFrame((_, delta) => {
    const alpha = 1 - Math.exp(-delta * 6);
    camera.position.lerp(desiredPos.current, alpha);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, alpha);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      minDistance={0.8}
      maxDistance={3.2}
      enablePan={false}
    />
  );
}

export default function SkeletonCanvas(props: SkeletonCanvasProps) {
  return (
    <Canvas
      camera={{ position: ANATOMY_CAMERA_PRESETS.anterior.position, fov: 42 }}
      dpr={[1, 2]}
      className="w-full h-full"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", () => props.onLoadError(), false);
      }}
    >
      <color attach="background" args={["#061A1B"]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 4]} intensity={1.3} color="#EAF7F7" />
      <directionalLight position={[-3, 2, -4]} intensity={0.7} color="#9CD8D9" />
      <Suspense fallback={null}>
        <SkeletonModel
          modelUrl={props.modelUrl}
          selectedRegion={props.selectedRegion}
          onSelectRegion={props.onSelectRegion}
        />
      </Suspense>
      <CameraRig
        selectedRegion={props.selectedRegion}
        viewPreset={props.viewPreset}
        zoomFactor={props.zoomFactor}
        orbitAngleDeg={props.orbitAngleDeg}
      />
    </Canvas>
  );
}
