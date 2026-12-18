import { AccessControlProvider } from "@refinedev/core";
import { newEnforcer, StringAdapter } from "casbin";
import {  model } from "../acessController";
import { permissionService } from "../libs/permissionService";
import { resources } from "../resources";

export interface ResourcePermissions {
  resource: string;
  actions: string[];
}

function buildCasbinPolicyString(
  permissions: ResourcePermissions[],
  isSuperAdmin: boolean,
): string {
  // SuperAdmin — policy wildcard: cho phép mọi resource, mọi action
  // keyMatch(obj, "*") khớp mọi obj, regexMatch(act, ".*") khớp mọi act
  if (isSuperAdmin) {
    return "p, user, *, .*, allow";
  }

  const lines: string[] = [];

  for (const { resource, actions } of permissions) {
    const listCreateActions = actions.filter((a) =>
      ["list", "create"].includes(a),
    );
    const itemActions = actions.filter((a) =>
      ["edit", "delete", "show"].includes(a),
    );

    // Custom actions (import-leads, reset-password...) không thuộc 2 nhóm trên
    const customActions = actions.filter(
      (a) => !["list", "create", "edit", "delete", "show"].includes(a),
    );

    if (listCreateActions.length) {
      lines.push(
        `p, user, ${resource}, (${listCreateActions.join("|")}), allow`,
      );
    }
    if (itemActions.length) {
      // collection-level: dùng cho check không có id (vd: nút bật/tắt rộng)
      lines.push(`p, user, ${resource}, (${itemActions.join("|")}), allow`);
      // item-level: check theo từng record theo id
      lines.push(`p, user, ${resource}/*, (${itemActions.join("|")}), allow`);
    }
    if (customActions.length) {
      lines.push(`p, user, ${resource}, ^(${customActions.join("|")})$, allow`);
    }
  }

  return lines.join(" \n ");
}

// Cache enforcer theo policy string — tránh build lại khi permissions không đổi
let cachedPolicyString: string | null = null;
let cachedEnforcer: Awaited<ReturnType<typeof newEnforcer>> | null = null;

async function getEnforcer() {
  const response = await permissionService.getOrFetch();
  const permissions = response?.casbin ?? [];
  const isSuperAdmin = response?.isSuperAdmin ?? false;

  const policyString = buildCasbinPolicyString(permissions, isSuperAdmin);

  const adapter = new StringAdapter(policyString);

  // Chỉ build lại enforcer khi policy thực sự thay đổi
  if (policyString !== cachedPolicyString || !cachedEnforcer) {
    cachedPolicyString = policyString;
    cachedEnforcer = await newEnforcer(model, adapter);
  }

  return cachedEnforcer;
}

export function clearEnforcerCache() {
  cachedPolicyString = null;
  cachedEnforcer = null;
}

export const accessControlProvider: AccessControlProvider = {
  can: async ({ action, params, resource }) => {
    const enforcer = await getEnforcer();
    const isUiParent = resources.some((r) => r.meta?.parent === resource);

    if (isUiParent) {
      const children = resources.filter((r) => r.meta?.parent === resource);
      const childChecks = await Promise.all(
        children.map((child) => enforcer.enforce("user", child.name, "list")),
      );
      return { can: childChecks.some(Boolean) };
    }
    if (action === "delete" || action === "edit" || action === "show") {
      // Có id → check item-level (users/*), không có id → check collection-level (users)
      const obj = params?.id
        ? `${resource}/${params.id}`
        : resource;
      return {
        can: await enforcer.enforce("user", obj, action),
      };
    }

    if (action === "field") {
      return {
        can: await enforcer.enforce(
          "user",
          `${resource}/${params?.field}`,
          action,
        ),
      };
    }

    // For custom / non-CRUD permissions (chat, website-config, dashboard...)
    // the backend returns action = permission name (e.g., "chat" → action: "chat")
    // but CanAccess at route-level typically uses action="list".
    // Fallback: if default enforce fails, try enforce with action = resource name.
    const defaultCheck = await enforcer.enforce("user", resource, action);
    if (defaultCheck) {
      return { can: true };
    }

    // Fallback for custom single-action permissions (e.g., "chat", "website-config")
    // where action="list" but policy has action="chat" or action="website-config"
    const fallbackCheck = await enforcer.enforce("user", resource, resource);
    return { can: fallbackCheck };
  },
};
