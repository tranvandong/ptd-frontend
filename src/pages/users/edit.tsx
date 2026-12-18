import React from "react";
import {
  HttpError,
  IResourceComponentsProps,
} from "@refinedev/core";
import { Edit, useForm, useSelect } from "@refinedev/antd";
import { Form, Input, Switch, Select } from "antd";

import { Role } from "../../types/auth.type";
import { User } from "./types";

export const UsersEdit: React.FC<IResourceComponentsProps> = () => {
  const { formProps, saveButtonProps, query } = useForm<
    User,
    HttpError,
    User
  >({
    meta: { join: { field: "roles" } },
  });
  const { selectProps: rolesSelectProps } = useSelect<Role>({
    resource: "roles",
  });

  const queryData = query?.data?.data;
  const initialValues = queryData
    ? {
        ...queryData,
        // API trả roles dạng object; select multiple cần mảng id (roles: string[])
        roles: (queryData.roles as Role[] | undefined)?.map((role) => role.id),
      }
    : undefined;

  return (
    <Edit saveButtonProps={saveButtonProps}>
      <Form
        {...formProps}
        layout="vertical"
        initialValues={initialValues}
      >
        <Form.Item
          label="Họ tên"
          name="fullName"
          rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { type: "email", message: "Email không hợp lệ" },
            { required: true, message: "Vui lòng nhập email" },
          ]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="Số điện thoại" name="phoneNumber">
          <Input placeholder="Nhập số điện thoại" />
        </Form.Item>
        <Form.Item label={"Vai trò"} name="roles">
          <Select
            {...rolesSelectProps}
            mode="multiple"
            placeholder="Chọn vai trò"
          />
        </Form.Item>
        <Form.Item
          label={"Trạng thái"}
          name={["isActive"]}
          valuePropName="checked"
        >
          <Switch
            checkedChildren="Hoạt động"
            unCheckedChildren="Ngừng hoạt động"
          />
        </Form.Item>
      </Form>
    </Edit>
  );
};