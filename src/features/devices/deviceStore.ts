import { create } from "zustand";
import type { Device, DeviceType, MeshDevice } from "@/types/device";
import { getDeviceTypes, getDevices, getMeshDevices } from "./deviceApi";

interface DeviceState {
  deviceTypes: DeviceType[];
  devices: Device[];
  meshDevices: MeshDevice[];
  isLoading: boolean;
  error: string | null;
  loadDeviceTypes: () => Promise<void>;
  loadDevices: () => Promise<void>;
  loadMeshDevices: () => Promise<void>;
  getDeviceByMeshId: (meshId: string) => Device | null;
}

export const useDeviceStore = create<DeviceState>((set, get) => ({
  deviceTypes: [],
  devices: [],
  meshDevices: [],
  isLoading: false,
  error: null,

  loadDeviceTypes: async () => {
    set({ isLoading: true, error: null });
    try {
      const types = await getDeviceTypes();
      set({ deviceTypes: types, isLoading: false });
    } catch (error) {
      set({ error: "Failed to load device types", isLoading: false });
    }
  },

  loadDevices: async () => {
    set({ isLoading: true, error: null });
    try {
      const devices = await getDevices();
      set({ devices, isLoading: false });
    } catch (error) {
      set({ error: "Failed to load devices", isLoading: false });
    }
  },

  loadMeshDevices: async () => {
    set({ isLoading: true, error: null });
    try {
      const meshDevices = await getMeshDevices();
      set({ meshDevices, isLoading: false });
    } catch (error) {
      set({ error: "Failed to load mesh devices", isLoading: false });
    }
  },

  getDeviceByMeshId: (meshId: string) => {
    const { meshDevices, devices } = get();
    const meshDevice = meshDevices.find(md => md.meshId === meshId);
    if (!meshDevice) return null;
    return devices.find(d => d.id === meshDevice.deviceId) || null;
  },
}));
