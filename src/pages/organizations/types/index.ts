import { IBaseRecord, Scalars } from "../../../types/definition.type";

export type DonViType = "so" | "truong";

export type Organization = IBaseRecord & {
  name: string;
  type: DonViType;
  phone?: string | null;
  address?: string | null;
  email?: string | null;
  parentId?: string | null;
  parent?: Pick<Organization, "id" | "name" | "type"> | null;
  children?: Organization[];
  path?: string;
  createdAt?: Scalars["DateTime"];
  updatedAt?: Scalars["DateTime"];
  createdBy?: string;
  updatedBy?: string;
};
