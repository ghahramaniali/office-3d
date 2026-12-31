export {
  useAssignMeshDevice,
  useDeleteMeshDevice,
  useGetDeviceById,
  useGetDevices,
  useGetDeviceTypes,
  useGetMeshDeviceById,
  useGetMeshDevices,
  useUpdateDevice,
} from "@/api/devices/devicesHooks";

export type {
  Device,
  DeviceStateRequest,
  DeviceType,
  DevicesQueryParams,
  MeshDevice,
  MeshDeviceRequest,
} from "@/api/devices/devicesTypes";
