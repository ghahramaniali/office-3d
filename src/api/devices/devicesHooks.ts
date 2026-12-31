"use client";

import { useQuery } from "@tanstack/react-query";
import { useGenericMutation } from "@/utils/reactQuery";
import { deviceKeys } from "./deviceKeys";
import {
  assignMeshDevice,
  deleteMeshDevice,
  getDeviceById,
  getDevices,
  getDeviceTypes,
  getMeshDeviceById,
  getMeshDevices,
  updateDevice,
} from "./devicesApi";
import type {
  Device,
  DeviceStateRequest,
  DeviceType,
  DevicesQueryParams,
  MeshDevice,
  MeshDeviceRequest,
  MeshDevicesQueryParams,
} from "./devicesTypes";

export function useGetDeviceTypes() {
  return useQuery<DeviceType[]>({
    queryKey: deviceKeys.types(),
    queryFn: getDeviceTypes,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useGetDevices(params: DevicesQueryParams = {}) {
  return useQuery<Device[]>({
    queryKey: deviceKeys.list(params),
    queryFn: () => getDevices(params),
    staleTime: 0,
    gcTime: 0,
  });
}

export function useGetDeviceById(id?: string | null) {
  return useQuery<Device>({
    queryKey: deviceKeys.detail(id ?? ""),
    queryFn: () => getDeviceById(id!),
    enabled: Boolean(id),
    staleTime: 0,
    gcTime: Infinity,
  });
}

export function useGetMeshDevices(params: MeshDevicesQueryParams = {}) {
  return useQuery<MeshDevice[]>({
    queryKey: deviceKeys.mesh.list(params),
    queryFn: () => getMeshDevices(params),
    staleTime: 0,
    gcTime: 0,
  });
}

export function useGetMeshDeviceById(id?: string | null) {
  return useQuery<MeshDevice>({
    queryKey: deviceKeys.mesh.detail(id ?? ""),
    queryFn: () => getMeshDeviceById(id!),
    enabled: Boolean(id),
    staleTime: 0,
    gcTime: Infinity,
  });
}

export function useUpdateDevice() {
  return useGenericMutation<Device, DeviceStateRequest>({
    queryKey: deviceKeys.all,
    mutationFn: async (input, params) => {
      const id = params?.routeParams && "id" in params.routeParams
        ? String((params.routeParams as { id: string }).id)
        : "";
      if (!id || !input) {
        throw new Error("Device id and state are required");
      }
      return updateDevice(id, input);
    },
  });
}

export function useAssignMeshDevice() {
  return useGenericMutation<
    MeshDevice,
    MeshDeviceRequest & { existingId?: string | null }
  >({
    queryKey: deviceKeys.all,
    mutationFn: async (input) => {
      if (!input?.floorSlug || !input.meshId || !input.deviceId) {
        throw new Error("Floor, mesh id, and device id are required");
      }
      return assignMeshDevice(
        input.floorSlug,
        input.meshId,
        input.deviceId,
        input.existingId,
      );
    },
  });
}

export function useDeleteMeshDevice() {
  return useGenericMutation<void, { id: string }>({
    queryKey: deviceKeys.all,
    mutationFn: async (input, params) => {
      const id =
        input?.id ||
        (params?.routeParams && "id" in params.routeParams
          ? String((params.routeParams as { id: string }).id)
          : "");
      if (!id) {
        throw new Error("Mesh assignment id is required");
      }
      await deleteMeshDevice(id);
    },
  });
}
