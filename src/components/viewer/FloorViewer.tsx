"use client";

import { Suspense, useCallback, useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { Spinner } from "@/components/ui/spinner";
import { Model } from "./Model";
import { MeshNameToast } from "./MeshNameToast";
import { ModelErrorBoundary } from "./ModelErrorBoundary";
import { ModeToggle } from "./ModeToggle";
import { DeviceActionPanel } from "./DeviceActionPanel";
import { MeshDeviceEditPanel } from "./MeshDeviceEditPanel";
import type { Floor } from "@/types/floor";
import { localizeFloor } from "@/features/floors/localize";
import { useI18n } from "@/i18n/I18nProvider";
import { useDeviceStore } from "@/features/devices/deviceStore";
import styles from "./FloorViewer.module.css";

type ViewMode = "action" | "edit";

interface FloorViewerProps {
  floor: Floor;
}

export function FloorViewer({ floor }: FloorViewerProps) {
  const { dictionary } = useI18n();
  const copy = localizeFloor(floor, dictionary);
  const [loadedPath, setLoadedPath] = useState<string | null>(null);
  const [clickedMesh, setClickedMesh] = useState<string | null>(null);
  const [mode, setMode] = useState<ViewMode>("action");
  const { loadDevices, loadMeshDevices, getDeviceByMeshId } = useDeviceStore();

  const isLoading = loadedPath !== floor.modelPath;

  useEffect(() => {
    loadDevices();
    loadMeshDevices();
  }, [loadDevices, loadMeshDevices]);

  const handleReady = useCallback(
    () => setLoadedPath(floor.modelPath),
    [floor.modelPath],
  );
  const handleMeshClick = useCallback(
    (meshName: string) => setClickedMesh(meshName),
    [],
  );
  const handleCloseToast = useCallback(() => setClickedMesh(null), []);
  const handleClosePanel = useCallback(() => setClickedMesh(null), []);

  const linkedDevice = clickedMesh ? getDeviceByMeshId(clickedMesh) : null;

  const handleToggleDevice = () => {
    console.log("Toggle device:", linkedDevice?.id);
  };

  const handleSpeedChange = (speed: number) => {
    console.log("Speed change:", speed);
  };

  const handleTemperatureChange = (temp: number) => {
    console.log("Temperature change:", temp);
  };

  // Warm the cache so navigating between floors does not re-download.
  useGLTF.preload(floor.modelPath);

  return (
    <div className={styles.viewer}>
      <ModelErrorBoundary
        key={floor.modelPath}
        modelPath={floor.modelPath}
        title={dictionary.viewer.errorTitle}
        missingFile={dictionary.viewer.missingFile}
      >
        <Canvas
          camera={{ position: [50, 50, 50], fov: 50 }}
          shadows
          style={{ position: "absolute", inset: 0 }}
        >
          <hemisphereLight args={["#f8fafc", "#94a3b8", 0.55]} />
          <ambientLight intensity={0.5} />
          <directionalLight position={[18, 28, 12]} intensity={1} castShadow />

          <Suspense fallback={null}>
            <Model
              key={floor.modelPath}
              modelPath={floor.modelPath}
              onReady={handleReady}
              onMeshClick={handleMeshClick}
            />
          </Suspense>

          <OrbitControls enablePan enableZoom enableRotate />
        </Canvas>
      </ModelErrorBoundary>

      <div className={styles.badge}>
        <strong>{copy.title}</strong>
        <span>{dictionary.viewer.hint}</span>
      </div>

      <ModeToggle mode={mode} onModeChange={setMode} />

      {isLoading && (
        <Spinner overlay="container" label={dictionary.viewer.loading} />
      )}

      {mode === "action" && linkedDevice && clickedMesh && (
        <DeviceActionPanel
          device={linkedDevice}
          onClose={handleClosePanel}
          onToggle={handleToggleDevice}
          onSpeedChange={handleSpeedChange}
          onTemperatureChange={handleTemperatureChange}
        />
      )}

      {mode === "edit" && clickedMesh && (
        <MeshDeviceEditPanel
          meshId={clickedMesh}
          onClose={handleClosePanel}
          onRefresh={() => {
            loadMeshDevices();
          }}
        />
      )}

      <MeshNameToast meshName={clickedMesh} onClose={handleCloseToast} />
    </div>
  );
}
