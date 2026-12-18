import { Edit, useForm } from "@refinedev/antd";
import { Form, Input } from "antd";
import PermissionGrid from "./components/PermisionGrid";

export const RolesEdit = () => {
  const { formProps, saveButtonProps } = useForm({});

  return (
    <Edit saveButtonProps={saveButtonProps}>
      <Form {...formProps} layout="vertical">
        <Form.Item
          label="Tên vai trò"
          name={["title"]}
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Mã vai trò"
          name={["code"]}
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          name={"permissions"}
          label="Quyền truy cập"
          rules={[{ required: true }]}
        >
          <PermissionGrid />
        </Form.Item>
      </Form>
    </Edit>
  );
};
