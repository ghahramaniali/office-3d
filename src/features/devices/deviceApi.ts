import { authClient } from "@/lib/http/authClient";
import type {
  Device,
  DeviceStateRequest,
  DeviceType,
  MeshDevice,
  MeshDeviceRequest,
} from "@/types/device";

export async function getDeviceTypes(): Promise<DeviceType[]> {
  const response = await authClient.get<DeviceType[]>("/api/devices/types");
  return response.data;
}

export async function getDevices(): Promise<Device[]> {
  const response = await authClient.get<Device[]>("/api/devices");
  return response.data;
}

export async function getDevice(id: string): Promise<Device> {
  const response = await authClient.get<Device>(`/api/devices/${id}`);
  return response.data;
}

export async function updateDeviceState(
  id: string,
  request: DeviceStateRequest,
): Promise<Device> {
  const response = await authClient.patch<Device>(`/api/devices/${id}`, request);
  return response.data;
}

export async function getMeshDevices(): Promise<MeshDevice[]> {
  const response = await authClient.get<MeshDevice[]>("/api/devices/mesh");
  return response.data;
}

export async function getMeshDevice(id: string): Promise<MeshDevice> {
  const response = await authClient.get<MeshDevice>(`/api/devices/mesh/${id}`);
  return response.data;
}

export async function getMeshDeviceByMeshId(meshId: string): Promise<MeshDevice | null> {
  try {
    const response = await authClient.get<MeshDevice>(
      `/api/devices/mesh/by-mesh/${encodeURIComponent(meshId)}`,
    );
    return response.data;
  } catch {
    return null;
  }
}

export async function createMeshDevice(request: MeshDeviceRequest): Promise<MeshDevice> {
  const response = await authClient.post<MeshDevice>("/api/devices/mesh", request);
  return response.data;
}

export async function updateMeshDevice(
  id: string,
  request: MeshDeviceRequest,
): Promise<MeshDevice> {
  const response = await authClient.put<MeshDevice>(`/api/devices/mesh/${id}`, request);
  return response.data;
}

export async function deleteMeshDevice(id: string): Promise<void> {
  await authClient.delete(`/api/devices/mesh/${id}`);
}

export function apiErrorMessage(error: unknown, fallback: string) {
  const err = error as { response?: { data?: { message?: string } }; message?: string };
  return err.response?.data?.message || err.message || fallback;
}
