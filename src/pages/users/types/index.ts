import { IBaseKey, IBaseRecord, Scalars } from "../../../types/definition.type";
import { USER_STATUS_SOURCE } from "../constants";

export type UserStatus = (typeof USER_STATUS_SOURCE)[number]["value"];

export type User = IBaseRecord & {
  fullName: string;
  email: string;
  username: string;
  password: string;
  isActive: UserStatus;
  donViId: IBaseKey;
  roles: unknown;
  donVi: unknown;
  lastLoginAt: Scalars["DateTime"];
};

export const SYS_ROLE = {
  SUPER_ADMIN: "__super_admin_role__",
  LEADER: "__leader_role__",
  SALE: "__sale_role__",
  SYSTEM: "__system_role__",
} as const;

export type SysRole = (typeof SYS_ROLE)[keyof typeof SYS_ROLE];
