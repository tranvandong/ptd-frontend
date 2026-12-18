import { IBaseKey, IBaseRecord } from "./definition.type";
import { Permission } from "./permission.type";

export type Role = IBaseRecord & {
  code: string;
  title: string;
  permissions: Array<Permission>;
};

export type User = IBaseRecord & {
  firstName: string;
  lastName: string;
  username: string;
  password?: string;
  isActive: string;
  roles?: Role[];
};

export type PermissionDefinition = {
  __typename?: "PermissionDefinition";
  name: string;
  description: string;
  assignable: string;
};

export interface PermissionGridRow {
  label: string;
  description: string;
  permissions: PermissionDefinition[];
}

export type LoginCredentials = {
  username: string;
  password: string;
  remember?: boolean;
};
