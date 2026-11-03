import { AccessControlProvider } from "@refinedev/core";
import { newEnforcer, StringAdapter } from "casbin";
import {  model } from "../acessController";
import { permissionService } from "../libs/permissionService";
import { resources } from "../resources";

export interface ResourcePermissions {
  resource: string;
  actions: string[];
}

function buildCasbinPolicyString(permissions: ResourcePermissions[]): string {
  const lines: string[] = [];

  for (const { resource, actions } of permissions) {
    // if (resource === "*") {
    //   lines.push(`p, admin, *, .*`);
    //   lines.push(`g, user, admin`);
    //   continue;
    // }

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
  const permissions = await permissionService
    .getOrFetch()
    .then((p) => p?.casbin);

  const policyString = buildCasbinPolicyString(permissions ?? []);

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
      return {
        can: await enforcer.enforce(
          "user",
          `${resource}/${params?.id}`,
          action,
        ),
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

    return {
      can: await enforcer.enforce("user", resource, action),
    };
  },
};
