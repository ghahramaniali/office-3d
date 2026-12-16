"use client";

import { useState, useEffect } from "react";
import { Device, MeshDevice } from "@/types/device";
import { createMeshDevice, updateMeshDevice, deleteMeshDevice, getMeshDevices } from "@/features/devices/deviceApi";
import { useDeviceStore } from "@/features/devices/deviceStore";
import styles from "./MeshDeviceEditPanel.module.css";

interface MeshDeviceEditPanelProps {
  meshId: string;
  onClose: () => void;
  onRefresh: () => void;
}

export function MeshDeviceEditPanel({ meshId, onClose, onRefresh }: MeshDeviceEditPanelProps) {
  const { devices, meshDevices, loadDevices, loadMeshDevices } = useDeviceStore();
  const [linkedDevice, setLinkedDevice] = useState<Device | null>(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadDevices();
    loadMeshDevices();
  }, [loadDevices, loadMeshDevices]);

  useEffect(() => {
    const meshDevice = useDeviceStore.getState().getDeviceByMeshId(meshId);
    setLinkedDevice(meshDevice);
    if (meshDevice) {
      setSelectedDeviceId(meshDevice.id);
    }
  }, [meshId, meshDevices]);

  const handleLink = async () => {
    if (!selectedDeviceId) return;

    setIsSaving(true);
    try {
      if (linkedDevice) {
        await updateMeshDevice(linkedDevice.id, { meshId, deviceId: selectedDeviceId });
      } else {
        await createMeshDevice({ meshId, deviceId: selectedDeviceId });
      }
      await loadMeshDevices();
      const newLinkedDevice = useDeviceStore.getState().getDeviceByMeshId(meshId);
      setLinkedDevice(newLinkedDevice);
      setIsEditing(false);
      onRefresh();
    } catch (error) {
      console.error("Failed to link device:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUnlink = async () => {
    if (!linkedDevice) return;

    setIsSaving(true);
    try {
      const allMeshDevices = await getMeshDevices();
      const meshDevice = allMeshDevices.find(md => md.meshId === meshId);
      if (meshDevice) {
        await deleteMeshDevice(meshDevice.id);
        await loadMeshDevices();
        setLinkedDevice(null);
        setSelectedDeviceId("");
        onRefresh();
      }
    } catch (error) {
      console.error("Failed to unlink device:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h3>Mesh: {meshId}</h3>
        <button onClick={onClose} className={styles.closeButton}>×</button>
      </div>

      {linkedDevice && !isEditing ? (
        <div className={styles.linkedInfo}>
          <div className={styles.deviceInfo}>
            <span className={styles.label}>Linked Device:</span>
            <span className={styles.deviceName}>{linkedDevice.name}</span>
          </div>
          <div className={styles.deviceDetails}>
            <span>{linkedDevice.deviceType.name}</span>
            <span>{linkedDevice.location}</span>
            <span className={linkedDevice.isOnline ? styles.online : styles.offline}>
              {linkedDevice.isOnline ? "Online" : "Offline"}
            </span>
          </div>
          <div className={styles.actions}>
            <button onClick={() => setIsEditing(true)} className={styles.button}>
              Change Device
            </button>
            <button onClick={handleUnlink} className={`${styles.button} ${styles.danger}`} disabled={isSaving}>
              {isSaving ? "Unlinking..." : "Unlink"}
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.editForm}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Select Device:</label>
            <select
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className={styles.select}
            >
              <option value="">-- Select a device --</option>
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.name} ({device.deviceType.name})
                </option>
              ))}
            </select>
          </div>

          {selectedDeviceId && (
            <div className={styles.selectedDevice}>
              {(() => {
                const device = devices.find(d => d.id === selectedDeviceId);
                if (!device) return null;
                return (
                  <div className={styles.deviceDetails}>
                    <span>{device.deviceType.name}</span>
                    <span>{device.location}</span>
                    <span className={device.isOnline ? styles.online : styles.offline}>
                      {device.isOnline ? "Online" : "Offline"}
                    </span>
                  </div>
                );
              })()}
            </div>
          )}

          <div className={styles.actions}>
            <button
              onClick={handleLink}
              className={styles.button}
              disabled={!selectedDeviceId || isSaving}
            >
              {isSaving ? "Saving..." : linkedDevice ? "Update" : "Link"}
            </button>
            {linkedDevice && (
              <button onClick={() => setIsEditing(false)} className={styles.button}>
                Cancel
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
