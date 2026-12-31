"use client";

import { useState } from "react";
import { toast } from "@/components/ui/toast";
import { apiErrorMessage } from "@/utils/api";
import {
  useAssignMeshDevice,
  useDeleteMeshDevice,
  useGetDevices,
  useGetDeviceTypes,
  useGetMeshDevices,
} from "@/hooks/useDevices";
import { useI18n } from "@/i18n/I18nProvider";
import { SelectDropdown } from "./SelectDropdown";
import styles from "./MeshDeviceEditPanel.module.css";

interface MeshDeviceEditPanelProps {
  floorSlug: string;
  meshId: string;
  onClose: () => void;
}

export function MeshDeviceEditPanel({
  floorSlug,
  meshId,
  onClose,
}: MeshDeviceEditPanelProps) {
  const { dictionary } = useI18n();
  const copy = dictionary.viewer;
  const deviceTypes = useGetDeviceTypes().data ?? [];
  const devices = useGetDevices().data ?? [];
  const meshDevices = useGetMeshDevices({ floorSlug }).data ?? [];
  const assignMeshDevice = useAssignMeshDevice();
  const deleteMeshDevice = useDeleteMeshDevice();

  const linkedMesh =
    meshDevices.find((item) => item.floorSlug === floorSlug && item.meshId === meshId) ??
    null;
  const linkedDevice = linkedMesh
    ? devices.find((device) => device.id === linkedMesh.deviceId) ?? null
    : null;
  const linkedDeviceIds = new Set(meshDevices.map((item) => item.deviceId));

  const [draftTypeId, setDraftTypeId] = useState<string | null>(null);
  const [draftDeviceId, setDraftDeviceId] = useState<string | null>(null);

  const selectedTypeId = draftTypeId ?? linkedDevice?.deviceType.id ?? "";
  const selectedDeviceId =
    draftDeviceId ??
    (linkedDevice && linkedDevice.deviceType.id === selectedTypeId ? linkedDevice.id : "");

  const availableDevices = selectedTypeId
    ? devices.filter((device) => device.deviceType.id === selectedTypeId)
    : [];

  const isSaving = assignMeshDevice.isPending || deleteMeshDevice.isPending;

  const typeLabel = (typeName: string) => {
    const labels = copy.deviceTypes as Record<string, string>;
    return labels[typeName] ?? typeName;
  };

  const handleTypeChange = (typeId: string) => {
    setDraftTypeId(typeId);
    setDraftDeviceId("");
  };

  const handleSave = async () => {
    if (!selectedDeviceId) return;
    try {
      await assignMeshDevice.mutateAsync({
        input: {
          floorSlug,
          meshId,
          deviceId: selectedDeviceId,
          existingId: linkedMesh?.id,
        },
      });
      toast.success(copy.assignmentSaved);
    } catch (error) {
      toast.error(apiErrorMessage(error, copy.assignmentFailed));
    }
  };

  const handleUnlink = async () => {
    if (!linkedMesh) return;
    try {
      await deleteMeshDevice.mutateAsync({
        input: { id: linkedMesh.id },
        params: { routeParams: { id: linkedMesh.id } },
      });
      setDraftTypeId("");
      setDraftDeviceId("");
      toast.success(copy.assignmentRemoved);
    } catch (error) {
      toast.error(apiErrorMessage(error, copy.assignmentFailed));
    }
  };

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div>
          <p className={styles.kicker}>{copy.editMode}</p>
          <h3 dir="ltr">{meshId}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={styles.closeButton}
          aria-label={dictionary.common.close}
        >
          ×
        </button>
      </div>

      {linkedDevice && (
        <div className={styles.linkedInfo}>
          <span className={styles.label}>{copy.linkedDevice}</span>
          <span className={styles.deviceName}>{linkedDevice.name}</span>
          <div className={styles.deviceDetails}>
            <span>{typeLabel(linkedDevice.deviceType.name)}</span>
            {linkedDevice.serialNumber && <span dir="ltr">{linkedDevice.serialNumber}</span>}
            {linkedDevice.location && <span>{linkedDevice.location}</span>}
          </div>
        </div>
      )}

      <div className={styles.editForm}>
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="device-type-select">
            {copy.chooseDeviceType}
          </label>
          <SelectDropdown
            id="device-type-select"
            value={selectedTypeId}
            placeholder={copy.selectDeviceType}
            onChange={handleTypeChange}
            options={deviceTypes.map((type) => ({
              value: type.id,
              label: typeLabel(type.name),
            }))}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="device-select">
            {copy.chooseDevice}
          </label>
          <SelectDropdown
            id="device-select"
            value={selectedDeviceId}
            placeholder={copy.selectDevice}
            disabled={!selectedTypeId}
            onChange={setDraftDeviceId}
            options={availableDevices.map((device) => ({
              value: device.id,
              label: device.name,
              hint: device.serialNumber ?? undefined,
              suffix: linkedDeviceIds.has(device.id) ? copy.linkedSuffix : undefined,
            }))}
          />
        </div>

        {selectedTypeId && availableDevices.length === 0 && (
          <p className={styles.help}>{copy.noDevicesForType}</p>
        )}

        <div className={styles.actions}>
          <button
            type="button"
            onClick={handleSave}
            className={styles.button}
            disabled={!selectedDeviceId || isSaving || selectedDeviceId === linkedDevice?.id}
          >
            {isSaving ? copy.saving : copy.saveAssignment}
          </button>
          {linkedMesh && (
            <button
              type="button"
              onClick={handleUnlink}
              className={`${styles.button} ${styles.danger}`}
              disabled={isSaving}
            >
              {copy.unlink}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
