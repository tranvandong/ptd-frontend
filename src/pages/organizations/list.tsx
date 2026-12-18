import React, { useState, useCallback, useMemo } from "react";
import { IResourceComponentsProps, useCustom } from "@refinedev/core";
import { List } from "@refinedev/antd";
import { Table, Tag, Space, Button, Card, Input, Select } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import { Organization } from "./types";
import { DON_VI_TYPE_LABEL, DON_VI_TYPE_OPTIONS } from "./constants";

const colorType: Record<string, string> = {
  so: "#1677ff",
  truong: "#52c41a",
};

// Chuyển flat list → tree (parentId)
const buildTree = (items: Organization[]): Organization[] => {
  const map = new Map<string, Organization>();
  const roots: Organization[] = [];

  items.forEach((item) => {
    map.set(item.id, { ...item, children: [] });
  });

  map.forEach((node) => {
    if (node.parentId && map.has(node.parentId)) {
      map.get(node.parentId)!.children!.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
};

export const OrganizationsList: React.FC<IResourceComponentsProps> = () => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string | undefined>();

  // Gọi /organizations/descendants — trả về flat list (path ltree)
  const { result, isLoading, refetch } = useCustom<Organization[]>({
    url: "organizations/descendants",
    method: "get",
    config: { query: {} },
  });

  const rawData: Organization[] = result.data ?? [];

  // Filter phía client
  const filteredData = useMemo(() => {
    return rawData.filter((o) => {
      if (search && !o.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (typeFilter && o.type !== typeFilter) return false;
      return true;
    });
  }, [rawData, search, typeFilter]);

  const treeData = useMemo(() => buildTree(filteredData), [filteredData]);

  const handleReset = useCallback(() => {
    setSearch("");
    setTypeFilter(undefined);
  }, []);

  const columns = [
    {
      title: "Tên đơn vị",
      dataIndex: "name",
      key: "name",
      render: (name: string, record: Organization) => {
        const indent = record.type === "truong" ? { paddingLeft: 24 } : {};
        return (
          <Space>
            <span style={indent}>{name}</span>
          </Space>
        );
      },
    },
    {
      title: "Loại",
      dataIndex: "type",
      key: "type",
      width: 100,
      render: (type: string) => (
        <Tag color={colorType[type]}>{DON_VI_TYPE_LABEL[type] ?? type}</Tag>
      ),
    },
    {
      title: "Điện thoại",
      dataIndex: "phone",
      key: "phone",
      render: (v: string) => v || "-",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (v: string) => v || "-",
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 80,
      render: (_: unknown, record: Organization) => (
        <Button
          type="link"
          size="small"
          onClick={() =>
            (window.location.href = `/organizations/edit/${record.id}`)
          }
          style={{ padding: "0 4px" }}
        >
          Sửa
        </Button>
      ),
    },
  ];

  return (
    <List title={"Đơn vị"} createButtonProps={{ href: "/organizations/create" }}>
      {/* Filter */}
      <Card bordered={false} size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="Tìm tên đơn vị..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 240 }}
            allowClear
          />
          <Select
            options={DON_VI_TYPE_OPTIONS}
            value={typeFilter}
            onChange={setTypeFilter}
            placeholder="Lọc theo loại"
            style={{ width: 140 }}
            allowClear
          />
          <Button icon={<ReloadOutlined />} onClick={handleReset}>
            Làm mới
          </Button>
        </Space>
      </Card>

      {/* Tree Table */}
      <Table
        rowKey="id"
        dataSource={treeData}
        loading={isLoading}
        pagination={false}
        columns={columns}
      />
    </List>
  );
};
