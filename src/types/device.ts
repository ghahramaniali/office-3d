export interface DeviceType {
  id: string;
  name: string;
  description: string;
}

export interface Device {
  id: string;
  name: string;
  deviceTypeId: string;
  deviceType: DeviceType;
  isOnline: boolean;
  lastSeenAtUtc: string;
  createdAtUtc: string;
  location?: string;
  macAddress?: string;
  serialNumber?: string;
  brightness?: number;
  color?: string;
  isOn?: boolean;
  temperature?: number;
  speed?: number;
  mode?: string;
  isDoorOpen?: boolean;
}

export interface MeshDevice {
  id: string;
  meshId: string;
  deviceId: string;
  deviceName: string;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface MeshDeviceRequest {
  meshId: string;
  deviceId: string;
}
