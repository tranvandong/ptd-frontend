import type { DonViType } from "../types";

export const DON_VI_TYPE_SOURCE = [
  { value: "so", label: "Sở" },
  { value: "truong", label: "Trường" },
] as const;

export type DonViTypeValue = (typeof DON_VI_TYPE_SOURCE)[number]["value"];

export const DON_VI_TYPE_OPTIONS = DON_VI_TYPE_SOURCE.map((o) => ({
  label: o.label,
  value: o.value,
}));

export const DON_VI_TYPE_LABEL: Record<DonViType, string> = {
  so: "Sở",
  truong: "Trường",
};
