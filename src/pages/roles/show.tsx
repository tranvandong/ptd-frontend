import { DateField, MarkdownField, Show, TextField } from "@refinedev/antd";
import { useOne, useShow } from "@refinedev/core";
import { Typography } from "antd";
import React from "react";
import PermissionGrid from "./components/PermisionGrid";

const { Title } = Typography;

export const RolesShow = () => {
  const {
    result: record,
    query: { isLoading },
  } = useShow({});

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>{"ID"}</Title>
      <TextField value={record?.id} />
      <Title level={5}>{"Tên vai trò"}</Title>
      <TextField value={record?.title} />
      <Title level={5}>{"Mã vai trò"}</Title>
      <TextField code value={record?.code} />
      <Title level={5}>{"CreatedAt"}</Title>
      <DateField value={record?.createdAt} />
      <Title level={5}>{"Quyền truy cập"}</Title>
      <PermissionGrid value={record?.permissions} disabled />
    </Show>
  );
};
