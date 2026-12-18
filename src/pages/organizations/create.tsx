import { IResourceComponentsProps } from "@refinedev/core";
import { Create, useForm, useSelect } from "@refinedev/antd";
import { Form, Input, Select } from "antd";
import { Organization } from "./types";
import { DON_VI_TYPE_OPTIONS } from "./constants";

export const OrganizationsCreate: React.FC<IResourceComponentsProps> = () => {
  const { form, formProps, saveButtonProps } = useForm<Organization>();

  const { selectProps: parentSelectProps } = useSelect<Organization>({
    resource: "organizations",
    filters: [{ field: "type", operator: "eq", value: "so" }],
  });

  const handleValuesChange = (changed: Record<string, unknown>) => {
    // Sở không được có đơn vị cha → làm sạch parentId khi chuyển sang "so"
    if (changed.type === "so") {
      form?.setFieldsValue({ parentId: undefined });
    }
  };

  return (
    <Create saveButtonProps={saveButtonProps}>
      <Form
        {...formProps}
        layout="vertical"
        onValuesChange={handleValuesChange}
      >
        <Form.Item
          label="Tên đơn vị"
          name="name"
          rules={[{ required: true, message: "Vui lòng nhập tên đơn vị" }]}
        >
          <Input placeholder="Nhập tên đơn vị" />
        </Form.Item>
        <Form.Item
          label="Loại"
          name="type"
          rules={[{ required: true, message: "Vui lòng chọn loại" }]}
        >
          <Select options={DON_VI_TYPE_OPTIONS} placeholder="Chọn loại" />
        </Form.Item>
        <Form.Item
          noStyle
          shouldUpdate={(prev, cur) => prev.type !== cur.type}
        >
          {({ getFieldValue }) =>
            getFieldValue("type") === "truong" ? (
              <Form.Item
                label="Đơn vị cha"
                name="parentId"
                rules={[
                  { required: true, message: "Vui lòng chọn đơn vị cha (Sở)" },
                ]}
              >
                <Select
                  {...parentSelectProps}
                  placeholder="Chọn Sở"
                />
              </Form.Item>
            ) : null
          }
        </Form.Item>
        <Form.Item label="Điện thoại" name="phone">
          <Input placeholder="Nhập điện thoại" />
        </Form.Item>
        <Form.Item
          label="Email"
          name="email"
          rules={[{ type: "email", message: "Email không hợp lệ" }]}
        >
          <Input placeholder="Nhập email" />
        </Form.Item>
        <Form.Item label="Địa chỉ" name="address">
          <Input placeholder="Nhập địa chỉ" />
        </Form.Item>
      </Form>
    </Create>
  );
};
