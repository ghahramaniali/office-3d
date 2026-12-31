import { ApiRoutes, ApiUtility, unwrapData, unwrapList } from "@/utils/api";
import type {
  Device,
  DeviceStateRequest,
  DeviceType,
  DevicesQueryParams,
  MeshDevice,
  MeshDeviceRequest,
  MeshDevicesQueryParams,
} from "./devicesTypes";

export async function getDeviceTypes(): Promise<DeviceType[]> {
  const response = await ApiUtility.get<DeviceType[] | { data: DeviceType[] }>(
    ApiRoutes.deviceTypes,
  );
  return unwrapList<DeviceType>(response.data);
}

export async function getDevices(params: DevicesQueryParams = {}): Promise<Device[]> {
  const response = await ApiUtility.get<Device[] | { data: Device[] }>(ApiRoutes.devices, {
    queryParams: params,
  });
  return unwrapList<Device>(response.data);
}

export async function getDeviceById(id: string): Promise<Device> {
  const response = await ApiUtility.get<Device>(ApiRoutes.deviceById, {
    routeParams: { id },
  });
  return unwrapData<Device>(response.data);
}

export async function updateDevice(
  id: string,
  input: DeviceStateRequest,
): Promise<Device> {
  const response = await ApiUtility.patch<Device>(ApiRoutes.deviceById, input, {
    routeParams: { id },
  });
  return unwrapData<Device>(response.data);
}

export async function getMeshDevices(
  params: MeshDevicesQueryParams = {},
): Promise<MeshDevice[]> {
  const response = await ApiUtility.get<MeshDevice[] | { data: MeshDevice[] }>(
    ApiRoutes.meshDevices,
    { queryParams: params },
  );
  return unwrapList<MeshDevice>(response.data);
}

export async function getMeshDeviceById(id: string): Promise<MeshDevice> {
  const response = await ApiUtility.get<MeshDevice>(ApiRoutes.meshDeviceById, {
    routeParams: { id },
  });
  return unwrapData<MeshDevice>(response.data);
}

export async function getMeshDeviceByMeshId(
  meshId: string,
  floorSlug: string,
): Promise<MeshDevice | null> {
  try {
    const response = await ApiUtility.get<MeshDevice>(ApiRoutes.meshDeviceByMeshId, {
      routeParams: { meshId },
      queryParams: { floorSlug },
      showError: false,
    });
    return unwrapData<MeshDevice>(response.data);
  } catch {
    return null;
  }
}

export async function createMeshDevice(input: MeshDeviceRequest): Promise<MeshDevice> {
  const response = await ApiUtility.post<MeshDevice>(ApiRoutes.meshDevices, input);
  return unwrapData<MeshDevice>(response.data);
}

export async function updateMeshDevice(
  id: string,
  input: MeshDeviceRequest,
): Promise<MeshDevice> {
  const response = await ApiUtility.put<MeshDevice>(ApiRoutes.meshDeviceById, input, {
    routeParams: { id },
  });
  return unwrapData<MeshDevice>(response.data);
}

export async function deleteMeshDevice(id: string): Promise<void> {
  await ApiUtility.delete(ApiRoutes.meshDeviceById, {
    routeParams: { id },
  });
}

export async function assignMeshDevice(
  floorSlug: string,
  meshId: string,
  deviceId: string,
  existingId?: string | null,
): Promise<MeshDevice> {
  const input = { floorSlug, meshId, deviceId };
  if (existingId) {
    return updateMeshDevice(existingId, input);
  }
  return createMeshDevice(input);
}
