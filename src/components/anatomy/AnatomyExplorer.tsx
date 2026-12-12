"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, RotateCcw, ZoomIn } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { AnatomyRegionKey, Dictionary } from "@/messages";
import {
  ANATOMY_REGIONS_ORDER,
  ANATOMY_REGION_CONFIG,
} from "./anatomy-data";

const DynamicSkeletonCanvas = dynamic(() => import("./SkeletonCanvas"), {
  ssr: false,
});

interface AnatomyExplorerProps {
  locale: Locale;
  dict: Dictionary;
  compact?: boolean;
  initialRegion?: AnatomyRegionKey;
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")),
    );
  } catch {
    return false;
  }
}

export function AnatomyExplorer({
  locale,
  dict,
  compact = false,
  initialRegion = "Knee",
}: AnatomyExplorerProps) {
  const modelUrl =
    process.env.NEXT_PUBLIC_SKELETON_MODEL_URL || "/models/human-skeleton-v1.glb";

  const [selectedRegion, setSelectedRegion] = useState<AnatomyRegionKey>(initialRegion);
  const [focusMode, setFocusMode] = useState<"overview" | "region">("overview");
  const [viewPreset, setViewPreset] = useState<"anterior" | "posterior">("anterior");
  const [zoom, setZoom] = useState<number>(1.0);
  const [angle, setAngle] = useState<number>(0);
  const [cameraVersion, setCameraVersion] = useState<number>(0);
  const [rigOffset, setRigOffset] = useState<{ tx: number; ty: number }>({
    tx: 0,
    ty: 0,
  });
  const [modelReady, setModelReady] = useState<boolean>(false);
  const [webglAvailable, setWebglAvailable] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    async function checkEnvironment() {
      const hasWebgl = detectWebGL();
      if (!active) return;
      if (!hasWebgl) {
        setWebglAvailable(false);
        setModelReady(false);
        return;
      }

      try {
        const res = await fetch(modelUrl, { method: "HEAD" });
        if (!active) return;
        setModelReady(res.ok);
      } catch {
        if (!active) return;
        setModelReady(false);
      }
    }

    void checkEnvironment();

    return () => {
      active = false;
    };
  }, [modelUrl]);

  const activeData = dict.anatomy.regions[selectedRegion];
  const activeConfig = ANATOMY_REGION_CONFIG[selectedRegion];

  function handleSelectRegion(region: AnatomyRegionKey) {
    setSelectedRegion(region);
    setFocusMode("region");
    setCameraVersion((v) => v + 1);
    const cfg = ANATOMY_REGION_CONFIG[region];
    setZoom(cfg.fallbackRig.scale);
    setRigOffset({ tx: cfg.fallbackRig.tx, ty: cfg.fallbackRig.ty });
  }

  function handleViewPreset(next: "anterior" | "posterior") {
    setViewPreset(next);
    setFocusMode("overview");
    setAngle(next === "posterior" ? 180 : 0);
    setZoom(1.0);
    setCameraVersion((v) => v + 1);
  }

  function handleZoomCycle() {
    setZoom((prev) => (prev >= 1.4 ? 1.0 : Number((prev + 0.2).toFixed(1))));
    setCameraVersion((v) => v + 1);
  }

  function handleResetCamera() {
    setViewPreset("anterior");
    setFocusMode("overview");
    setZoom(1.0);
    setAngle(0);
    setRigOffset({ tx: 0, ty: 0 });
    setCameraVersion((v) => v + 1);
  }

  return (
    <section
      id="anatomy-3d"
      className={`${
        compact ? "py-16 lg:py-20 border-y" : "py-12 lg:py-16 border-b"
      } bg-deep-teal text-soft-mint border-dark-outline`}
    >
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-8 lg:gap-10">
        {/* Header & Camera Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl flex flex-col gap-2">
            <p className="text-label-md font-label uppercase text-aqua-teal">
              {dict.anatomy.eyebrow}
            </p>
            {compact ? (
              <h2 className="font-display text-display-md-mobile lg:text-display-md text-soft-mint">
                {dict.anatomy.previewTitle}
              </h2>
            ) : (
              <h1 className="font-display text-display-md-mobile lg:text-display-md text-soft-mint">
                {dict.anatomy.title}
              </h1>
            )}
            <p className="text-body-md text-light-aqua">{dict.anatomy.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleViewPreset("anterior")}
              aria-pressed={viewPreset === "anterior"}
              className={`px-4 py-2 rounded text-label-md font-label btn-press ${
                viewPreset === "anterior"
                  ? "bg-primary-teal text-light-on-primary"
                  : "bg-dark-surface-container border border-dark-outline text-light-aqua"
              }`}
            >
              {dict.anatomy.anteriorBtn}
            </button>
            <button
              type="button"
              onClick={() => handleViewPreset("posterior")}
              aria-pressed={viewPreset === "posterior"}
              className={`px-4 py-2 rounded text-label-md font-label btn-press ${
                viewPreset === "posterior"
                  ? "bg-primary-teal text-light-on-primary"
                  : "bg-dark-surface-container border border-dark-outline text-light-aqua"
              }`}
            >
              {dict.anatomy.posteriorBtn}
            </button>
            <button
              type="button"
              onClick={handleZoomCycle}
              aria-label={dict.anatomy.zoomLabel}
              className="px-3.5 py-2 rounded bg-dark-surface-container border border-dark-outline text-aqua-teal text-label-md font-label inline-flex items-center gap-1.5 btn-press tabular-nums"
            >
              <ZoomIn className="w-4 h-4" aria-hidden="true" />
              <span>{zoom.toFixed(1)}x</span>
            </button>
            <button
              type="button"
              onClick={handleResetCamera}
              className="px-3.5 py-2 rounded bg-dark-surface-container border border-dark-outline text-light-aqua text-label-md font-label inline-flex items-center gap-1.5 btn-press"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{dict.anatomy.resetBtn}</span>
            </button>
          </div>
        </div>

        {/* Main 3D Stage + Info Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Viewport */}
          <div
            data-model-format="glb/gltf"
            data-renderer="threejs-r3f"
            data-model-status={modelReady ? "live-glb" : "fallback-pending-asset"}
            className="lg:col-span-6 p-4 sm:p-5 rounded-xl bg-dark-surface-container-low border border-dark-outline flex flex-col gap-4"
          >
            <div className="w-full flex flex-wrap items-center justify-between gap-2 text-label-sm text-aqua-teal min-w-0">
              <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm min-w-0 break-all sm:break-normal">
                <span className="w-2 h-2 rounded-full bg-secondary-teal shrink-0" />
                <span>
                  {viewPreset === "anterior"
                    ? dict.anatomy.anteriorBtn
                    : dict.anatomy.posteriorBtn}
                </span>
                · <span>{activeData.referenceMesh}</span>
              </span>
              <span className="font-mono text-mono-sm tabular-nums text-light-aqua">
                Cam [{activeConfig.camera3D.map((v) => v.toFixed(2)).join(", ")}] · {angle}°
              </span>
            </div>

            <div className="relative w-full aspect-[4/5] h-[480px] sm:h-[520px] rounded-lg overflow-hidden bg-deep-teal border border-dark-outline flex items-center justify-center">
              {modelReady && webglAvailable ? (
                <DynamicSkeletonCanvas
                  modelUrl={modelUrl}
                  selectedRegion={selectedRegion}
                  focusMode={focusMode}
                  viewPreset={viewPreset}
                  zoomFactor={zoom}
                  orbitAngleDeg={angle}
                  cameraVersion={cameraVersion}
                  onSelectRegion={handleSelectRegion}
                  onLoadError={() => setModelReady(false)}
                />
              ) : (
                <div
                  className="relative w-full h-full motion-reduce-safe"
                  style={{
                    perspective: "1200px",
                    transformStyle: "preserve-3d",
                    transform: `scale(${zoom}) translate(${rigOffset.tx}px, ${rigOffset.ty}px) rotateY(${angle}deg)`,
                    transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <Image
                    src="/images/skeleton-preview-fallback.png"
                    alt="Anatomical human skeleton interactive preview fallback"
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-contain opacity-95 select-none"
                    priority={!compact}
                  />
                  {ANATOMY_REGIONS_ORDER.map((regionKey) => {
                    const cfg = ANATOMY_REGION_CONFIG[regionKey];
                    const isSelected = selectedRegion === regionKey;
                    return (
                      <button
                        key={regionKey}
                        type="button"
                        onClick={() => handleSelectRegion(regionKey)}
                        style={{ top: cfg.hotspot.top, left: cfg.hotspot.left }}
                        aria-label={dict.anatomy.regions[regionKey].shortLabel}
                        aria-pressed={isSelected}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-light-on-primary ${
                          isSelected
                            ? "w-6 h-6 bg-secondary-teal border-2 border-light-on-primary ring-4 ring-aqua-teal/30 shadow-lg scale-110"
                            : "w-4 h-4 bg-primary-teal border-2 border-light-aqua shadow-md hover:scale-125"
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded bg-deep-teal/95 border border-dark-outline text-label-sm text-light-aqua">
              <span>
                {!webglAvailable
                  ? dict.anatomy.webglUnavailableNotice
                  : modelReady
                    ? dict.anatomy.liveGlbBadge
                    : dict.anatomy.fallbackNotice}
              </span>
              {!modelReady && (
                <span className="font-mono text-mono-sm text-aqua-teal">
                  {dict.anatomy.modelPendingNotice}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="orbit-slider" className="text-label-sm text-light-aqua shrink-0">
                {dict.anatomy.orbitLabel}
              </label>
              <input
                id="orbit-slider"
                type="range"
                min={0}
                max={360}
                value={angle}
                onChange={(e) => {
                  setAngle(Number(e.target.value));
                  setCameraVersion((v) => v + 1);
                }}
                aria-label={dict.anatomy.orbitLabel}
                className="w-full accent-aqua-teal"
              />
              <span className="font-mono text-mono-sm text-aqua-teal tabular-nums w-10 text-right">
                {angle}°
              </span>
            </div>
          </div>

          {/* 8 Accessible Region Selectors + Educational Panel */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div
              role="group"
              aria-label={dict.anatomy.keyboardSelectLabel}
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
            >
              {ANATOMY_REGIONS_ORDER.map((regionKey) => {
                const isSelected = selectedRegion === regionKey;
                return (
                  <button
                    key={regionKey}
                    type="button"
                    onClick={() => handleSelectRegion(regionKey)}
                    aria-pressed={isSelected}
                    className={`px-3 py-2.5 rounded text-label-md lg:text-label-lg font-label transition-colors duration-150 btn-press ${
                      isSelected
                        ? "bg-primary-teal text-light-on-primary"
                        : "bg-dark-surface-container border border-dark-outline text-light-aqua hover:border-aqua-teal"
                    }`}
                  >
                    {dict.anatomy.regions[regionKey].shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="p-6 rounded-xl bg-dark-surface-container border border-dark-outline flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-label-sm font-label uppercase text-aqua-teal">
                  {dict.anatomy.selectedFocusEyebrow}
                </span>
                <span className="font-mono text-mono-sm text-light-aqua tabular-nums">
                  {activeConfig.target3D.map((v) => v.toFixed(2)).join(", ")}
                </span>
              </div>

              <h3 className="font-headline text-headline-md text-aqua-teal">
                {activeData.title}
              </h3>
              <p className="text-body-md text-light-aqua">{activeData.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded bg-deep-teal border border-dark-outline">
                  <p className="text-label-md font-label text-aqua-teal">
                    {dict.anatomy.relatedConditionsLabel}
                  </p>
                  <p className="text-body-sm text-light-aqua mt-1">
                    {activeData.conditions}
                  </p>
                </div>
                <div className="p-4 rounded bg-deep-teal border border-dark-outline">
                  <p className="text-label-md font-label text-aqua-teal">
                    {dict.anatomy.treatmentPathwayLabel}
                  </p>
                  <p className="text-body-sm text-light-aqua mt-1">
                    {activeData.pathway}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dark-outline pt-4">
                <p className="text-label-sm text-muted-teal max-w-md">
                  {dict.common.medicalDisclaimer}
                </p>
                <Link
                  href={`/${locale}/booking?service=ortho-eval`}
                  className="px-4 py-2 rounded bg-aqua-teal text-deep-teal text-label-md font-label hover:bg-light-aqua transition-colors btn-press shrink-0"
                >
                  {dict.anatomy.bookEvaluationBtn}
                </Link>
              </div>
            </div>

            {compact && (
              <Link
                href={`/${locale}/treatments`}
                className="inline-flex items-center gap-2 text-label-lg font-label text-aqua-teal hover:underline self-start"
              >
                <span>{dict.anatomy.openFullTreatments}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
