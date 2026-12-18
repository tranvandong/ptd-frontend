import React, { useCallback } from "react";
import {
  CrudFilters,
  HttpError,
  IResourceComponentsProps,
  useCan,
} from "@refinedev/core";
import { useTable, List, EditButton, DeleteButton } from "@refinedev/antd";
import {
  Table,
  Space,
  Tag,
  Row,
  Col,
  Card,
  Statistic,
  Modal,
  Form,
  Input,
  Select,
  Button,
  Typography,
} from "antd";
import { ChangePasswordButton } from "../../components/buttons/change-password-button";
import { SYS_ROLE, SysRole, User } from "./types";
import { StatusSwitch } from "../../components/switchs/status-switch";
import { useResetPasswordModal } from "../../hooks/useChangePasswordModal";
import { USER_STATUS_SOURCE } from "./constants";
import { DefaultOptionType } from "antd/es/select";
import {
  FilterOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { formatDateTime } from "../../helpers/dayjs.helper";
import { CustomTag } from "../../components/ui/tags/CustomTag";
import { Role } from "../../types/auth.type";

const { Text } = Typography;

const colorRoles: Partial<Record<SysRole, string>> = {
  __leader_role__: "#0ba45f",
  __sale_role__: "#eb2f96",
};

export const UsersList: React.FC<IResourceComponentsProps> = () => {
  const {
    modalProps,
    formProps: changePasswordFormProps,
    show: showModal,
  } = useResetPasswordModal();
  const { tableProps, searchFormProps, setFilters } = useTable<
    User,
    HttpError,
    Partial<Pick<User, "username" | "isActive" | "donViId">>
  >({
    syncWithLocation: true,
    meta: { join: { field: "roles" } },
    onSearch: (params) => {
      const filters: CrudFilters = [];
      const { username, isActive, donViId } = params;
      if (username) {
        filters.push({
          field: "username",
          operator: "eq",
          value: username,
        });
      }
      if (isActive) {
        filters.push({
          field: "isActive",
          operator: "eq",
          value: isActive,
        });
      }
      if (donViId) {
        filters.push({
          field: "donViId",
          operator: "eq",
          value: donViId,
        });
      }
      return filters;
    },
  });

  // Quyền từ Casbin (GET /api/permissions/me → accessControlProvider)
  const { data: canCreateData } = useCan({
    resource: "users",
    action: "create",
  });

  const USER_STATUS_OPTIONS: DefaultOptionType[] = USER_STATUS_SOURCE.map(
    (o) => ({ ...o, value: o.value.toString() }),
  );

  const handleReset = useCallback(() => {
    searchFormProps.form?.resetFields();
    setFilters([], "replace");
  }, [searchFormProps.form, setFilters]);

  return (
    <>
      <List
        title={"Tài khoản"}
        canCreate={canCreateData?.can ?? false}
      >
        <Row gutter={16}>
          <Col span={6}>
            <Card
              bordered={false}
              size="small"
              title={
                <Space>
                  <FilterOutlined /> Bộ lọc tìm kiếm
                </Space>
              }
            >
              <Form {...searchFormProps} layout="vertical">
                <Form.Item name="username" label="Tài khoản">
                  <Input placeholder="Nhập tài khoản" />
                </Form.Item>
                <Form.Item name="isActive" label="Trạng thái">
                  <Select
                    options={USER_STATUS_OPTIONS}
                    placeholder="Chọn trạng thái"
                  />
                </Form.Item>
                <Form.Item>
                  <div style={{ textAlign: "right" }}>
                    <Space>
                      <Button onClick={handleReset} icon={<ReloadOutlined />}>
                        Làm mới
                      </Button>
                      <Button
                        htmlType="submit"
                        type="primary"
                        icon={<SearchOutlined />}
                      >
                        Lọc
                      </Button>
                    </Space>
                  </div>
                </Form.Item>
              </Form>
            </Card>
          </Col>
          <Col span={18}>
            <Table {...tableProps} rowKey="id">
              <Table.Column dataIndex="username" title={"Tài khoản"} />
              <Table.Column
                title={"Họ và tên"}
                dataIndex={"fullName"}
                render={(fullName: string) =>
                  fullName ? <Text strong>{fullName}</Text> : null
                }
              />
              <Table.Column
                dataIndex="lastLoginAt"
                title={"Đăng nhập gần nhất"}
                render={(value) =>
                  value ? formatDateTime(value) : "Chưa đăng nhập"
                }
              />
              <Table.Column
                dataIndex="roles"
                title={"Vai trò"}
                render={(roles) =>
                  roles?.map((role: Role) => (
                    <CustomTag color={colorRoles[role.code] || "#1677ff"}>
                      {role.title}
                    </CustomTag>
                  ))
                }
              />
              <Table.Column
                dataIndex="isActive"
                title={"Trạng thái"}
                render={(_, record: User) => <StatusSwitch record={record} />}
              />
              <Table.Column
                title={"Thao tác"}
                dataIndex="actions"
                render={(_, record: User) => (
                  <Space>
                    <EditButton
                      hideText
                      size="small"
                      recordItemId={record.id}
                    />
                    <ChangePasswordButton
                      onClick={() => showModal(record.id)}
                    />
                    <DeleteButton
                      hideText
                      size="small"
                      recordItemId={record.id}
                    />
                  </Space>
                )}
              />
            </Table>
          </Col>
        </Row>
      </List>
      <Modal {...modalProps}>
        <Form {...changePasswordFormProps} labelCol={{ span: 10 }}>
          <Form.Item
            label="Mật khẩu hiện tại"
            name="currentPassword"
            rules={[
              {
                required: true,
                message: "Vui lòng nhập mật khẩu hiện tại!",
              },
            ]}
          >
            <Input.Password placeholder="Nhập mật khẩu hiện tại" />
          </Form.Item>
          <Form.Item
            label="Mật khẩu mới"
            name="newPassword"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu mới!" }]}
          >
            <Input.Password placeholder="Nhập mật khẩu mới" />
          </Form.Item>
          <Form.Item
            label="Xác nhận mật khẩu mới"
            name="passwordConfirmation"
            dependencies={["newPassword"]}
            hasFeedback
            rules={[
              {
                required: true,
                message: "Vui lòng xác nhận mật khẩu mới!",
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("newPassword") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Mật khẩu mới không khớp!"));
                },
              }),
            ]}
          >
            <Input.Password placeholder="Nhập lại mật khẩu mới" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
