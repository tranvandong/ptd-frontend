import type { AuthProvider } from "@refinedev/core";
import { axiosInstance } from "@refinedev/nestjsx-crud";
import { tokenStore } from "../auth/token";
import {
  API_URL,
  getRefreshPromise,
  refreshToken,
  resetRefreshPromise,
} from "./data";
import { LoginCredentials } from "../types/auth.type";
import { clearEnforcerCache } from "./accessControl";
import { permissionService } from "../libs/permissionService";

class AuthError extends Error {
  statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);

    this.name = message;
    this.statusCode = statusCode;

    Object.setPrototypeOf(this, AuthError.prototype);
  }
}

export const authProvider: AuthProvider = {
  login: async ({ username, password, remember }: LoginCredentials) => {
    if (username && password) {
      try {
        const { data } = await axiosInstance.post<{ accessToken: string }>(
          `${API_URL}/auth/login`,
          {
            username,
            password,
            remember,
          },
        );
        tokenStore.set(data.accessToken);
        resetRefreshPromise();
      } catch (error) {
        throw new AuthError(error.message);
      }

      return {
        success: true,
        redirectTo: "/",
      };
    }

    return {
      success: false,
      error: {
        name: "LoginError",
        message: "Invalid username or password",
      },
    };
  },
  logout: async () => {
    try {
      await axiosInstance.post(
        `${API_URL}/auth/logout`,
        {},
        {
          _skipRefresh: true,
        },
      );
      permissionService.clear();
      clearEnforcerCache();
    } finally {
      tokenStore.clear();
    }
    return {
      success: true,
      redirectTo: "/login",
    };
  },
  check: async () => {
    const token = tokenStore.get();

    if (!token) {
      try {
        // 🔥 dùng getter để lấy promise hiện tại, nếu có thì chờ luôn
        const promise = getRefreshPromise() ?? refreshToken();
        await promise;
        resetRefreshPromise();
        await permissionService.getOrFetch();
        return { authenticated: true };
      } catch {
        return { authenticated: false, redirectTo: "/login" };
      }
    }
    return { authenticated: true };
  },
  getPermissions: async () => {
    try {
      // try {
      // const { data } = await axiosInstance.get(`${API_URL}/users/permissions`, {
      const data = await permissionService.getOrFetch();
      clearEnforcerCache(); // enforcer sẽ được build lại lần tới can() được gọi
      return data.permissions;

      // const { data } = await axiosInstance.get(`${API_URL}/users/permissions`, {
      //   _skipRefresh: true,
      // });
      // return data;
    } catch (error) {
      console.log(error);
    }
  },
  getIdentity: async () => {
    const { data } = await axiosInstance.get(`${API_URL}/users/profile`);
    return data;
  },
  onError: async (error) => {
    return error;
  },
};
