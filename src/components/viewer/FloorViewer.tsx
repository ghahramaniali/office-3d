"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Bounds, OrbitControls, useGLTF } from "@react-three/drei";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { Model, type MeshVisualState } from "./Model";
import { ModelErrorBoundary } from "./ModelErrorBoundary";
import { useViewerMode } from "./ViewerModeContext";
import { DeviceActionPanel } from "./DeviceActionPanel";
import { MeshDeviceEditPanel } from "./MeshDeviceEditPanel";
import { UnassignedMeshPanel } from "./UnassignedMeshPanel";
import type { Floor } from "@/types/floor";
import { localizeFloor } from "@/features/floors/localize";
import { useI18n } from "@/i18n/I18nProvider";
import { apiErrorMessage } from "@/utils/api";
import { deviceKind } from "@/features/devices/deviceKind";
import {
  useGetDevices,
  useGetMeshDevices,
  useUpdateDevice,
} from "@/hooks/useDevices";
import type { DeviceStateRequest } from "@/api/devices/devicesTypes";
import { isAdmin } from "@/features/users/access";
import { useGetCurrentUser, useAuthStore } from "@/hooks/useAuth";
import styles from "./FloorViewer.module.css";

interface FloorViewerProps {
  floor: Floor;
}

export function FloorViewer({ floor }: FloorViewerProps) {
  const { dictionary } = useI18n();
  const copy = localizeFloor(floor, dictionary);
  const viewerCopy = dictionary.viewer;
  const token = useAuthStore((state) => state.token);
  const currentUser = useGetCurrentUser(Boolean(token));
  const admin = isAdmin(currentUser.data);
  const [loadedPath, setLoadedPath] = useState<string | null>(null);
  const [clickedMesh, setClickedMesh] = useState<string | null>(null);
  const viewerMode = useViewerMode();
  const mode = viewerMode?.mode ?? "action";
  const setMode = viewerMode?.setMode ?? (() => undefined);
  const activeMode = admin ? mode : "action";

  const devicesQuery = useGetDevices();
  const meshDevicesQuery = useGetMeshDevices({ floorSlug: floor.slug });
  const updateDevice = useUpdateDevice();

  const devices = devicesQuery.data;
  const meshDevices = meshDevicesQuery.data;
  const isLoading =
    loadedPath !== floor.modelPath || devicesQuery.isLoading || meshDevicesQuery.isLoading;

  const handleReady = useCallback(
    () => setLoadedPath(floor.modelPath),
    [floor.modelPath],
  );
  const handleMeshClick = useCallback((meshName: string) => setClickedMesh(meshName), []);
  const handleClosePanel = useCallback(() => setClickedMesh(null), []);

  const linkedDevice = useMemo(() => {
    if (!clickedMesh || !meshDevices || !devices) return null;
    const meshDevice = meshDevices.find(
      (item) => item.floorSlug === floor.slug && item.meshId === clickedMesh,
    );
    if (!meshDevice) return null;
    return devices.find((device) => device.id === meshDevice.deviceId) ?? null;
  }, [clickedMesh, devices, floor.slug, meshDevices]);

  const meshStates = useMemo<MeshVisualState[]>(() => {
    if (!meshDevices || !devices) return [];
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

  const runDeviceUpdate = async (request: DeviceStateRequest) => {
    if (!linkedDevice) return;
    try {
      await updateDevice.mutateAsync({
        input: request,
        params: { routeParams: { id: linkedDevice.id } },
      });
    } catch (error) {
      toast.error(apiErrorMessage(error, viewerCopy.updateFailed));
    }
  };

  useGLTF.preload(floor.modelPath);

  useEffect(() => {
    if (devicesQuery.isError || meshDevicesQuery.isError) {
      toast.error(viewerCopy.loadFailed);
    }
  }, [devicesQuery.isError, meshDevicesQuery.isError, viewerCopy.loadFailed]);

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
        <strong className={activeMode === "edit" ? styles.badgeEdit : styles.badgeAction}>
          {copy.title}
        </strong>
        <span>
          {activeMode === "edit" ? viewerCopy.editHint : viewerCopy.actionHint}
        </span>
      </div>

      <div className={styles.hint}>
        <span>{dictionary.viewer.hint}</span>
      </div>

      {isLoading && (
        <Spinner overlay="container" label={dictionary.viewer.loading} />
      )}

      {activeMode === "action" && clickedMesh && linkedDevice && (
        <DeviceActionPanel
          device={linkedDevice}
          busy={updateDevice.isPending}
          onClose={handleClosePanel}
          onToggle={() => runDeviceUpdate({ isOn: !linkedDevice.isOn })}
          onModeChange={(nextMode) => runDeviceUpdate({ mode: nextMode })}
          onTemperatureChange={(temperature) => runDeviceUpdate({ temperature })}
        />
      )}

      {activeMode === "action" && clickedMesh && !linkedDevice && (
        <UnassignedMeshPanel
          meshId={clickedMesh}
          canAssign={admin}
          onClose={handleClosePanel}
          onSwitchToEdit={() => setMode("edit")}
        />
      )}

      {activeMode === "edit" && clickedMesh && (
        <MeshDeviceEditPanel
          key={`${floor.slug}:${clickedMesh}`}
          floorSlug={floor.slug}
          meshId={clickedMesh}
          onClose={handleClosePanel}
        />
      )}
    </div>
  );
}
