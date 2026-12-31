"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Bounds, OrbitControls, useGLTF } from "@react-three/drei";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { Model, type MeshVisualState } from "./Model";
import { ModelErrorBoundary } from "./ModelErrorBoundary";
import { ModeToggle, type ViewMode } from "./ModeToggle";
import { DeviceActionPanel } from "./DeviceActionPanel";
import { MeshDeviceEditPanel } from "./MeshDeviceEditPanel";
import { UnassignedMeshPanel } from "./UnassignedMeshPanel";
import type { Floor } from "@/types/floor";
import { localizeFloor } from "@/features/floors/localize";
import { useI18n } from "@/i18n/I18nProvider";
import { apiErrorMessage } from "@/features/devices/deviceApi";
import { deviceKind } from "@/features/devices/deviceKind";
import { useDeviceStore } from "@/features/devices/deviceStore";
import styles from "./FloorViewer.module.css";

interface FloorViewerProps {
  floor: Floor;
}

export function FloorViewer({ floor }: FloorViewerProps) {
  const { dictionary } = useI18n();
  const copy = localizeFloor(floor, dictionary);
  const viewerCopy = dictionary.viewer;
  const [loadedPath, setLoadedPath] = useState<string | null>(null);
  const [clickedMesh, setClickedMesh] = useState<string | null>(null);
  const [mode, setMode] = useState<ViewMode>("action");
  const [busy, setBusy] = useState(false);

  const devices = useDeviceStore((state) => state.devices);
  const meshDevices = useDeviceStore((state) => state.meshDevices);
  const loadAll = useDeviceStore((state) => state.loadAll);
  const getDeviceByMeshId = useDeviceStore((state) => state.getDeviceByMeshId);
  const updateDevice = useDeviceStore((state) => state.updateDevice);

  const isLoading = loadedPath !== floor.modelPath;

  useEffect(() => {
    loadAll().catch(() => {
      toast.error(viewerCopy.loadFailed);
    });
  }, [loadAll, viewerCopy.loadFailed]);

  const handleReady = useCallback(
    () => setLoadedPath(floor.modelPath),
    [floor.modelPath],
  );
  const handleMeshClick = useCallback((meshName: string) => setClickedMesh(meshName), []);
  const handleClosePanel = useCallback(() => setClickedMesh(null), []);
  const handleModeChange = useCallback((nextMode: ViewMode) => {
    setMode(nextMode);
    setClickedMesh(null);
  }, []);

  const linkedDevice = clickedMesh ? getDeviceByMeshId(clickedMesh) : null;

  const meshStates = useMemo<MeshVisualState[]>(() => {
    return meshDevices.flatMap((meshDevice) => {
      const device = devices.find((item) => item.id === meshDevice.deviceId);
      if (!device) return [];
      return [
        {
          meshId: meshDevice.meshId,
          kind: deviceKind(device),
          isOn: device.isOn,
        },
      ];
    });
  }, [devices, meshDevices]);

  const runDeviceUpdate = async (request: Parameters<typeof updateDevice>[1]) => {
    if (!linkedDevice) return;
    setBusy(true);
    try {
      await updateDevice(linkedDevice.id, request);
    } catch (error) {
      toast.error(apiErrorMessage(error, viewerCopy.updateFailed));
    } finally {
      setBusy(false);
    }
  };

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
            <Bounds fit clip observe margin={1.25}>
              <Model
                key={floor.modelPath}
                modelPath={floor.modelPath}
                meshStates={meshStates}
                selectedMeshId={clickedMesh}
                onReady={handleReady}
                onMeshClick={handleMeshClick}
              />
            </Bounds>
          </Suspense>

          <OrbitControls makeDefault enablePan enableZoom enableRotate />
        </Canvas>
      </ModelErrorBoundary>

      <div className={styles.badge}>
        <strong>{copy.title}</strong>
        <span>
          {mode === "edit" ? viewerCopy.editHint : viewerCopy.actionHint}
        </span>
      </div>

      <ModeToggle mode={mode} onModeChange={handleModeChange} />

      {isLoading && (
        <Spinner overlay="container" label={dictionary.viewer.loading} />
      )}

      {mode === "action" && clickedMesh && linkedDevice && (
        <DeviceActionPanel
          device={linkedDevice}
          busy={busy}
          onClose={handleClosePanel}
          onToggle={() => runDeviceUpdate({ isOn: !linkedDevice.isOn })}
          onModeChange={(nextMode) => runDeviceUpdate({ mode: nextMode })}
          onTemperatureChange={(temperature) => runDeviceUpdate({ temperature })}
        />
      )}

      {mode === "action" && clickedMesh && !linkedDevice && (
        <UnassignedMeshPanel
          meshId={clickedMesh}
          onClose={handleClosePanel}
          onSwitchToEdit={() => setMode("edit")}
        />
      )}

      {mode === "edit" && clickedMesh && (
        <MeshDeviceEditPanel
          key={clickedMesh}
          meshId={clickedMesh}
          onClose={handleClosePanel}
        />
      )}
    </div>
  );
}
