// types/axios.d.ts
import "axios";

declare module "axios" {
  interface AxiosRequestConfig {
    _skipRefresh?: boolean;
  }
}
