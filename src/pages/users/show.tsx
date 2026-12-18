import { NumberField, Show, TextField } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Typography } from "antd";
import React from "react";
import { User } from "../../types/auth.type";

const { Title } = Typography;

export const UsersShow = () => {
  const { result: record, query } = useShow<User>({});
  const { isLoading } = query;

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>{"Tên tài khoản"}</Title>
      <TextField value={record?.username} />
      <Title level={5}>{"Họ và tên"}</Title>
      <TextField value={record?.lastName + " " + record?.firstName} />
    </Show>
  );
};
