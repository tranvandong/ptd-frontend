import { Create, useForm, useSelect } from "@refinedev/antd";
import { Form, Input, Select } from "antd";
import PermissionGrid from "./components/PermisionGrid";

export const RolesCreate = () => {
  const { formProps, saveButtonProps } = useForm({});
  const { selectProps } = useSelect({
    resource: "permissions",
    optionLabel: "name",
    optionValue: "name",
  });

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label={"Tên vai trò"}
          name={["title"]}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label={"Mã vai trò"}
          name={["code"]}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label={"Quyền truy cập"}
          name={["permissions"]}
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Select {...selectProps} mode="multiple" />
        </Form.Item>
        <Form.Item>
          <PermissionGrid />
        </Form.Item>
      </Form>
    </Create>
  );
};
