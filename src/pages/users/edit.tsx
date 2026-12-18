import React, { useCallback, useEffect, useState } from "react";
import {
  HttpError,
  IResourceComponentsProps,
  useTranslate,
} from "@refinedev/core";
import { Edit, useForm, useSelect } from "@refinedev/antd";
import { Form, Input, Switch, Select } from "antd";

import { Role, User } from "../../types/auth.type";

export const UsersEdit: React.FC<IResourceComponentsProps> = () => {
  const { formProps, saveButtonProps } = useForm<
    User,
    HttpError,
    User
  >({
    meta: { join: { field: "roles" } },
  });
  const { selectProps: rolesSelectProps } = useSelect<Role>({
    resource: "roles",
  });

  return (
    <Edit saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item label="Họ tên" name="fullName" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item
          label={"email"}
          name="email"
          rules={[{ type: "email", message: "Email không hợp lệ" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item label={"Ảnh đại diện"} name="avatar">
          <Input />
        </Form.Item>
        <Form.Item
          label={"Vai trò"}
          name={["roles", 0, "id"]}
          rules={[
            {
              required: true,
            },
          ]}
          // getValueFromEvent={(values) => values.map((id: number) => ({ id }))}
          // getValueProps={(ids) => ids?.map(({ id }: { id: number }) => id)}
        >
          <Select
            {...rolesSelectProps}
            // mode="multiple"
            placeholder="Chọn vai trò"
          />
        </Form.Item>
        <Form.Item
          label={"Trạng thái"}
          name={["isActive"]}
          rules={[
            {
              required: true,
            },
          ]}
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
