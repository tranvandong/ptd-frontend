import {
  useApiUrl,
  useCustomMutation,
  useGetIdentity,
  useLogout,
} from "@refinedev/core";
import {
  Avatar,
  Button,
  Card,
  Drawer,
  Flex,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Typography,
} from "antd";
import {
  AntDesignOutlined,
  CloseOutlined,
  EditOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import React, { useEffect, useState } from "react";
import { IUser } from ".";

const { Text, Title } = Typography;

interface EditableRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  fieldKey: string;
  onSave: (field: string) => (value: string) => void;
  isSelect?: boolean;
  selectOptions?: { label: string; value: string }[];
}

function EditableRow({
  icon,
  label,
  value,
  fieldKey,
  onSave,
  isSelect,
  selectOptions,
}: EditableRowProps) {
  const [editing, setEditing] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  const handleSave = () => {
    onSave(fieldKey)(inputValue);
    setEditing(false);
  };

  const handleCancel = () => {
    setInputValue(value);
    setEditing(false);
  };

  return (
    <Flex
      align="center"
      gap={12}
      style={{ padding: "14px 16px", borderBottom: "1px solid #f0f0f0" }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 12,
          flex: 1,
        }}
      >
        {/* Icon */}
        <span>{icon}</span>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text type="secondary" style={{ display: "block", marginBottom: 2 }}>
            {label}
          </Text>

          {editing ? (
            <Flex gap={8} align="center">
              {isSelect ? (
                <Select
                  value={inputValue}
                  onChange={(val) => setInputValue(val)}
                  style={{ width: "100%" }}
                  options={selectOptions}
                />
              ) : (
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  autoFocus
                />
              )}
              <Space>
                <Button onClick={handleCancel}>Hủy</Button>
                <Button type="primary" onClick={handleSave}>
                  Lưu
                </Button>
              </Space>
            </Flex>
          ) : (
            <Text>{value || "—"}</Text>
          )}
        </div>
      </div>
      {/* Edit button */}
      {!editing && (
        <Button icon={<EditOutlined />} onClick={() => setEditing(true)} />
      )}
    </Flex>
  );
}

interface ProfileDrawerProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export function ProfileDrawer({ open, setOpen }: ProfileDrawerProps) {
  const drawerWidth = useDrawerWidth();
  const { mutate: logout } = useLogout();
  const { data: user, refetch: refetchUserProfile } = useGetIdentity<IUser>();
  const { mutate } = useCustomMutation();
  const apiUrl = useApiUrl();
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [form] = Form.useForm();

  const updateField = (field: string) => (value: string) => {
    mutate({
      url: `${apiUrl}/users/update-profile`,
      method: "patch",
      values: { [field]: value },
      successNotification: () => {
        refetchUserProfile();
        return {
          message: "Cập nhật thông tin thành công",
          description: "Cập nhật thành công",
          type: "success",
        };
      },
    });
  };

  const handleChangePassword = (values: {
    newPassword: string;
    currentPassword: string;
  }) => {
    mutate(
      {
        url: `${apiUrl}/users/change-password`,
        method: "patch",
        values: {
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        },
        successNotification: () => {
          logout();
          return {
            message: "Mật khẩu đã được đổi thành công",
            description: "Vui lòng đăng nhập lại",
            type: "success",
          };
        },
        errorNotification: (error) => {
          if (error.response?.status === 401) {
            return {
              message: "Mật khẩu hiện tại không chính xác",
              description: "Vui lòng nhập lại mật khẩu hiện tại",
              type: "error",
            };
          }
          return {
            message: "Đổi mật khẩu thất bại",
            description: error.message,
            type: "error",
          };
        },
      },
      {
        onSuccess: () => {
          form.resetFields();
          setPasswordModalOpen(false);
        },
      },
    );
  };

  return (
    <>
      <Drawer
        title="Account Settings"
        placement="right"
        width={drawerWidth}
        onClose={() => setOpen(false)}
        open={open}
        closeIcon={<CloseOutlined />}
      >
        {/* Avatar + Name */}
        <Flex align="center" gap={16} style={{ marginBottom: 28 }}>
          <Avatar
            size={90}
            src={user?.avatar}
            icon={!user?.avatar && <AntDesignOutlined />}
          />
          <Title level={3} style={{ margin: 0, fontWeight: 600 }}>
            {user?.fullName}
          </Title>
        </Flex>

        {/* User Profile Section */}
        <Card
          title={
            <Space>
              <UserOutlined /> Thông tin tài khoản
            </Space>
          }
          styles={{ body: { padding: 0 }, header: { padding: 14 } }}
        >
          <EditableRow
            icon={<UserOutlined />}
            label="Họ tên"
            value={user?.fullName || ""}
            fieldKey="fullName"
            onSave={updateField}
          />
          <EditableRow
            icon={<PhoneOutlined />}
            label="Số điện thoại"
            value={user?.phoneNumber || ""}
            fieldKey="phoneNumber"
            onSave={updateField}
          />
          <EditableRow
            icon={<MailOutlined />}
            label="Email"
            value={user?.email || ""}
            fieldKey="email"
            onSave={updateField}
          />
        </Card>

        {/* Change Password Button */}
        <Button
          icon={<LockOutlined />}
          onClick={() => setPasswordModalOpen(true)}
          style={{ marginTop: 16 }}
          block
          danger
        >
          Đổi mật khẩu
        </Button>
      </Drawer>

      {/* Change Password Modal */}
      <Modal
        title={
          <Space>
            <LockOutlined /> Đổi mật khẩu
          </Space>
        }
        open={passwordModalOpen}
        onCancel={() => {
          form.resetFields();
          setPasswordModalOpen(false);
        }}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleChangePassword}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="currentPassword"
            label="Mật khẩu hiện tại"
            rules={[
              { required: true, message: "Vui lòng nhập mật khẩu hiện tại" },
            ]}
            hasFeedback
          >
            <Input.Password placeholder="Nhập mật khẩu hiện tại" />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label="Mật khẩu mới"
            rules={[
              { required: true, message: "Vui lòng nhập mật khẩu mới" },
              {
                pattern:
                  /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\\[\]{};':"\\|,.<>\\/?]).{8,}$/,
                message:
                  "Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ in hoa, số và ký tự đặc biệt",
              },
            ]}
            hasFeedback
          >
            <Input.Password placeholder="Nhập mật khẩu mới" />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Xác nhận mật khẩu mới"
            dependencies={["newPassword"]}
            rules={[
              { required: true, message: "Vui lòng xác nhận mật khẩu mới" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("newPassword") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Mật khẩu xác nhận không khớp"),
                  );
                },
              }),
            ]}
            hasFeedback
          >
            <Input.Password placeholder="Nhập lại mật khẩu mới" />
          </Form.Item>

          <Flex justify="flex-end" gap={8}>
            <Button
              onClick={() => {
                form.resetFields();
                setPasswordModalOpen(false);
              }}
            >
              Hủy
            </Button>
            <Button type="primary" htmlType="submit">
              Xác nhận
            </Button>
          </Flex>
        </Form>
      </Modal>
    </>
  );
}

// ─── Responsive Hook ──────────────────────────────────────────────────────────

function useDrawerWidth(): number | string {
  const [width, setWidth] = useState<number | string>(600);

  useEffect(() => {
    const update = () => {
      const vw = window.innerWidth;
      if (vw <= 480) {
        setWidth("100%");
      } else if (vw <= 768) {
        setWidth("90vw");
      } else if (vw <= 1024) {
        setWidth(480);
      } else {
        setWidth(600);
      }
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return width;
}
