import { ResourceProps, ResourceRoutePath } from "@refinedev/core";
import { Permission } from "./permission.type";

type Brand<T, B> = T & { readonly __brand: B };

export type UUID = Brand<string, "UUID">;

export type Scalars = {
  UUID: string;
  DateTime: Date;
  Email: string;
  Phone: string;
  Money: number;
};

export type IBaseKey = UUID;

export type IBaseRecord = {
  id: IBaseKey;
  [key: string]: any;
};

export interface IResourceProps extends ResourceProps {
  import?: ResourceRoutePath;
}
