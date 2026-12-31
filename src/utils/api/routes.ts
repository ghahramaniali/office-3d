export class ApiRoutes {
  static readonly login = "api/auth/login";
  static readonly refresh = "api/auth/refresh";
  static readonly me = "api/auth/me";
  static readonly logout = "api/auth/logout";

  static readonly users = "api/users";
  static readonly userById = "api/users/{id}";

  static readonly devices = "api/devices";
  static readonly deviceById = "api/devices/{id}";
  static readonly deviceTypes = "api/devices/types";
  static readonly meshDevices = "api/devices/mesh";
  static readonly meshDeviceById = "api/devices/mesh/{id}";
  static readonly meshDeviceByMeshId = "api/devices/mesh/by-mesh/{meshId}";
}
