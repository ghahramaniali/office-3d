import { create } from "zustand";
import type { Device, DeviceStateRequest, DeviceType, MeshDevice } from "@/types/device";
import {
  createMeshDevice,
  deleteMeshDevice,
  getDeviceTypes,
  getDevices,
  getMeshDevices,
  updateDeviceState,
  updateMeshDevice,
} from "./deviceApi";

interface DeviceState {
  deviceTypes: DeviceType[];
  devices: Device[];
  meshDevices: MeshDevice[];
  isLoading: boolean;
  error: string | null;
  loadDeviceTypes: () => Promise<void>;
  loadDevices: () => Promise<void>;
  loadMeshDevices: () => Promise<void>;
  loadAll: () => Promise<void>;
  getDeviceByMeshId: (meshId: string) => Device | null;
  getMeshDeviceByMeshId: (meshId: string) => MeshDevice | null;
  updateDevice: (id: string, request: DeviceStateRequest) => Promise<Device>;
  assignMeshDevice: (meshId: string, deviceId: string) => Promise<MeshDevice>;
  unassignMeshDevice: (meshId: string) => Promise<void>;
}

export const useDeviceStore = create<DeviceState>((set, get) => ({
  deviceTypes: [],
  devices: [],
  meshDevices: [],
  isLoading: false,
  error: null,

  loadDeviceTypes: async () => {
    const types = await getDeviceTypes();
    set({ deviceTypes: types });
  },

  loadDevices: async () => {
    const devices = await getDevices();
    set({ devices });
  },

  loadMeshDevices: async () => {
    const meshDevices = await getMeshDevices();
    set({ meshDevices });
  },

  loadAll: async () => {
    set({ isLoading: true, error: null });
    try {
      const [deviceTypes, devices, meshDevices] = await Promise.all([
        getDeviceTypes(),
        getDevices(),
        getMeshDevices(),
      ]);
      set({ deviceTypes, devices, meshDevices, isLoading: false });
    } catch {
      set({ error: "Failed to load devices", isLoading: false });
      throw new Error("Failed to load devices");
    }
  },

  getDeviceByMeshId: (meshId: string) => {
    const { meshDevices, devices } = get();
    const meshDevice = meshDevices.find((item) => item.meshId === meshId);
    if (!meshDevice) return null;
    return devices.find((device) => device.id === meshDevice.deviceId) || null;
  },

  getMeshDeviceByMeshId: (meshId: string) => {
    return get().meshDevices.find((item) => item.meshId === meshId) || null;
  },

  updateDevice: async (id, request) => {
    const updated = await updateDeviceState(id, request);
    set((state) => ({
      devices: state.devices.map((device) => (device.id === id ? updated : device)),
    }));
    return updated;
  },

  assignMeshDevice: async (meshId, deviceId) => {
    const existing = get().getMeshDeviceByMeshId(meshId);
    const saved = existing
      ? await updateMeshDevice(existing.id, { meshId, deviceId })
      : await createMeshDevice({ meshId, deviceId });

    set((state) => {
      const withoutCurrent = state.meshDevices.filter(
        (item) => item.id !== saved.id && item.meshId !== meshId,
      );
      return { meshDevices: [...withoutCurrent, saved] };
    });

    return saved;
  },

  unassignMeshDevice: async (meshId) => {
    const existing = get().getMeshDeviceByMeshId(meshId);
    if (!existing) return;
    await deleteMeshDevice(existing.id);
    set((state) => ({
      meshDevices: state.meshDevices.filter((item) => item.id !== existing.id),
    }));
  },
}));
