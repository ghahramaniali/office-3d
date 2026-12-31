export interface DeviceType {
  id: string;
  name: string;
  description: string;
}

export interface Device {
  id: string;
  name: string;
  deviceType: DeviceType;
  isOnline: boolean;
  lastSeenAtUtc: string;
  createdAtUtc: string;
  location?: string | null;
  macAddress?: string | null;
  serialNumber?: string | null;
  brightness?: number | null;
  color?: string | null;
  isOn?: boolean | null;
  temperature?: number | null;
  speed?: number | null;
  mode?: string | null;
  isDoorOpen?: boolean | null;
}

export interface MeshDevice {
  id: string;
  floorSlug: string;
  meshId: string;
  deviceId: string;
  deviceName: string;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface MeshDeviceRequest {
  floorSlug: string;
  meshId: string;
  deviceId: string;
}

export interface MeshDevicesQueryParams {
  floorSlug?: string;
}

export interface DeviceStateRequest {
  isOn?: boolean;
  temperature?: number;
  speed?: number;
  mode?: string;
  isDoorOpen?: boolean;
}

export interface DevicesQueryParams {
  [key: string]: unknown;
}

export type DeviceKind = "light" | "fan" | "fridge" | "unknown";
