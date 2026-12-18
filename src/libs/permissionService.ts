// lib/permissionService.ts
import { axiosInstance } from "@refinedev/nestjsx-crud";
import { ResourcePermissions } from "../providers/accessControl";
import { API_URL } from "../providers/data";
import { tokenStore } from "../auth/token";

type PermissionResponse = {
  permissions: string[];
  casbin: ResourcePermissions[];
  isSuperAdmin: boolean;
};

let cache: PermissionResponse | null = null;

export const permissionService = {
  async getOrFetch(): Promise<PermissionResponse> {
    const accessToken = tokenStore.get();
    if (!cache && accessToken) {
      const { data } = await axiosInstance.get<PermissionResponse>(
        `${API_URL}/permissions/me`,
        { _skipRefresh: true },
      );
      cache = data;
    }
    return cache;
  },

  set(data: PermissionResponse) {
    cache = data;
  },

  clear() {
    cache = null;
  },
};
