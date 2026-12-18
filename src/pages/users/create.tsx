import { IResourceComponentsProps } from "@refinedev/core";
import { Create, useForm, useSelect } from "@refinedev/antd";
import { Form, Input, Select, Switch } from "antd";

import { Role, User } from "../../types/auth.type";

export const UsersCreate: React.FC<IResourceComponentsProps> = () => {
  const { formProps, saveButtonProps } = useForm<User>();

  const { selectProps: rolesSelectProps } = useSelect<Role>({
    resource: "roles",
  });

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label={"Họ tên"}
          name={["fullName"]}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label={"Tài khoản"}
          name="username"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label={"Mật khẩu"}
          name="password"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input.Password />
        </Form.Item>
        <Form.Item
          label={"Email"}
          name="email"
          rules={[
            {
              type: "email",
              message: "Email không hợp lệ",
            },
            {
              required: true,
            },
          ]}
        >
          <Input type="email" placeholder="Nhập email" />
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
        <Form.Item<User>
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
