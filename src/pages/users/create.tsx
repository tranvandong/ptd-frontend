import React from "react";
import { IResourceComponentsProps } from "@refinedev/core";
import { Create, useForm, useSelect } from "@refinedev/antd";
import { Form, Input, Select, Switch } from "antd";

import { Role } from "../../types/auth.type";
import { User } from "./types";

export const UsersCreate: React.FC<IResourceComponentsProps> = () => {
  const { formProps, saveButtonProps } = useForm<User>();

  const { selectProps: rolesSelectProps } = useSelect<Role>({
    resource: "roles",
  });

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label={"Tài khoản"}
          name="username"
          rules={[{ required: true, message: "Vui lòng nhập tài khoản" }]}
        >
          <Input placeholder="Nhập tài khoản" />
        </Form.Item>
        <Form.Item
          label={"Mật khẩu"}
          name="password"
          rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
        >
          <Input.Password placeholder="Nhập mật khẩu" />
        </Form.Item>
        <Form.Item
          label={"Họ tên"}
          name="fullName"
          rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
        >
          <Input placeholder="Nhập họ tên" />
        </Form.Item>
        <Form.Item
          label={"Email"}
          name="email"
          rules={[
            {
              type: "email",
              message: "Email không hợp lệ",
            },
            { required: true, message: "Vui lòng nhập email" },
          ]}
        >
          <Input type="email" placeholder="Nhập email" />
        </Form.Item>
        <Form.Item
          label={"Số điện thoại"}
          name="phoneNumber"
          rules={[{ required: true, message: "Vui lòng nhập số điện thoại" }]}
        >
          <Input placeholder="Nhập số điện thoại" />
        </Form.Item>
        <Form.Item
          label={"Vai trò"}
          name="roles"
          rules={[{ required: true, message: "Vui lòng chọn vai trò" }]}
        >
          <Select
            {...rolesSelectProps}
            mode="multiple"
            placeholder="Chọn vai trò"
          />
        </Form.Item>
        <Form.Item
          label={"Hoạt động"}
          name={["isActive"]}
          valuePropName="checked"
        >
          <Switch defaultChecked />
        </Form.Item>
      </Form>
    </Create>
  );
};