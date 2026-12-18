import { Checkbox, Flex, Tooltip, Typography } from "antd";
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useList } from "@refinedev/core";
import { ColorModeContext } from "../../../contexts/color-mode";

const { Text } = Typography;

export type PermissionDefinition = {
  __typename?: "PermissionDefinition";
  name: string;
  description: string;
  assignable: boolean;
  resource: string;
  action: string;
};

export interface PermissionGridRow {
  label: string;
  description: string;
  permissions: PermissionDefinition[];
}

interface PermissionGridProps {
  value?: string[];
  onChange?: (value: string[]) => void;
  disabled?: boolean;
}

const PermissionGrid: React.FC<PermissionGridProps> = ({
  value,
  onChange,
  disabled,
}) => {
  const { mode } = useContext(ColorModeContext);
  const [checked, setChecked] = useState<Set<string>>(
    () => new Set(value ?? []),
  );

  useEffect(() => {
    setChecked(new Set(value ?? []));
  }, [value]);

  const { result } = useList<PermissionDefinition>({
    resource: "permissions",
    pagination: { mode: "off" },
  });

  const permissions = result?.data ?? [];

  const gridData = useMemo<PermissionGridRow[]>(() => {
    const resourceGroups = new Map<string, PermissionDefinition[]>();
    for (const def of permissions) {
      const resource = def.resource ?? "other";
      const existing = resourceGroups.get(resource);
      if (existing) {
        existing.push(def);
      } else {
        resourceGroups.set(resource, [def]);
      }
    }

    const SINGLE_ACTION_GROUP = "general";
    const singleActionDefs: PermissionDefinition[] = [];

    const rows: PermissionGridRow[] = [];

    for (const [resource, defs] of resourceGroups.entries()) {
      if (defs.length === 1) {
        singleActionDefs.push(...defs);
      } else {
        rows.push({
          label: resource,
          description: defs[0].description,
          permissions: defs,
        });
      }
    }

    if (singleActionDefs.length > 0) {
      rows.unshift({
        label: SINGLE_ACTION_GROUP,
        description: "General permissions",
        permissions: singleActionDefs,
      });
    }

    return rows;
  }, [permissions]);

  const commit = useCallback(
    (next: Set<string>) => {
      setChecked(next);
      onChange?.([...next]);
    },
    [onChange],
  );

  const handleChange = useCallback(
    (permission: string, isChecked: boolean) => {
      if (disabled) return;
      const next = new Set(checked);
      if (isChecked) {
        next.add(permission);
      } else {
        next.delete(permission);
      }
      commit(next);
    },
    [checked, disabled, commit],
  );

  const toggleAll = useCallback(
    (defs: PermissionDefinition[]) => {
      if (disabled) return;
      const names = defs.map((d) => d.name);
      const allChecked = names.every((n) => checked.has(n));
      const next = new Set(checked);
      if (allChecked) {
        names.forEach((n) => next.delete(n));
      } else {
        names.forEach((n) => next.add(n));
      }
      commit(next);
    },
    [checked, disabled, commit],
  );

  return (
    <Flex vertical>
      {gridData.map((section, index) => {
        const allChecked = section.permissions.every((p) =>
          checked.has(p.name),
        );
        const someChecked =
          !allChecked && section.permissions.some((p) => checked.has(p.name));

        return (
          <div
            key={"permission-group-" + index}
            style={{
              paddingBottom: 16,
              border: mode === "dark" ? "1px solid #303030" : "1px solid #fafafa",
              borderRadius: "6px",
              marginBottom: 16,
            }}
          >
            {/* Group header */}
            <Flex
              align="center"
              justify="space-between"
              style={{
                marginBottom: 12,
                background: mode === "dark" ? "transparent" : "#f8f9fa",
                padding: "4px 8px",
                borderRadius: "6px 6px 0 0",
                borderBottom: mode === "dark" ? "1px solid #303030" : "1px solid #fafafa",
              }}
            >
              <div>
                <Checkbox
                  checked={allChecked}
                  indeterminate={someChecked}
                  onChange={() => toggleAll(section.permissions)}
                  style={{ fontWeight: 500 }}
                  disabled={disabled}
                >
                  <span style={{ fontSize: 16 }}>{section.label}</span>
                </Checkbox>
              </div>
            </Flex>

            {/* Action items */}
            <Flex wrap="wrap" style={{ paddingLeft: 32 }} gap="10px 0">
              {section.permissions.map((permission) => (
                <div key={permission.name} style={{ width: "25%" }}>
                  <Tooltip title={permission.description} placement="top">
                    <Checkbox
                      checked={checked.has(permission.name)}
                      onChange={(evt) =>
                        handleChange(permission.name, evt.target.checked)
                      }
                      disabled={disabled}
                    >
                      <span style={{ fontSize: 14 }}>{permission.action}</span>
                    </Checkbox>
                  </Tooltip>
                  <Text
                    type="secondary"
                    style={{ fontSize: 12, display: "block" }}
                  >
                    {permission.description}
                  </Text>
                </div>
              ))}
            </Flex>
          </div>
        );
      })}
    </Flex>
  );
};

export default PermissionGrid;
