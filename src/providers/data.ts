import nestjsxCrudDataProvider, {
  axiosInstance,
} from "@refinedev/nestjsx-crud";
import { tokenStore } from "../auth/token";

export const API_URL = import.meta.env.VITE_API_URL || "/api";

let _refreshPromise: Promise<string> | null = null;
let _refreshFailed = false; // 🔥 flag fail

export const refreshToken = () => {
  if (_refreshFailed) return Promise.reject(new Error("Refresh token expired")); // 🔥 không thử lại

  if (!_refreshPromise) {
    _refreshPromise = axiosInstance
      .post(`${API_URL}/auth/refresh-token`, {}, { _skipRefresh: true })
      .then(({ data }) => {
        tokenStore.set(data.accessToken);
        return data.accessToken as string;
      })
      .catch((err) => {
        _refreshPromise = null;
        _refreshFailed = true; // 🔥 đánh dấu fail
        return Promise.reject(err);
      });
  }
  return _refreshPromise;
};

export const resetRefreshPromise = () => {
  _refreshPromise = null;
  _refreshFailed = false; // 🔥 reset cả flag khi login lại
};
export const getRefreshPromise = () => _refreshPromise; // 🔥 getter

axiosInstance.interceptors.request.use(
  (config) => {
    const token = tokenStore.get();

    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

axiosInstance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const hasSession = error.response?.headers["x-has-session"];

    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original._skipRefresh && // 🔥 skip khi đang logout
      hasSession === "true"
    ) {
        console.log('retry');
        
      original._retry = true;
      try {
        const accessToken = await refreshToken();
        original.headers.Authorization = `Bearer ${accessToken}`;
        return axiosInstance(original);
      } catch (err) {
        const currentPath = window.location.pathname + window.location.search;
        window.location.href = `/login?to=${encodeURIComponent(currentPath)}`;
        tokenStore.clear();
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  },
);

export const dataProvider = nestjsxCrudDataProvider(API_URL, axiosInstance);
