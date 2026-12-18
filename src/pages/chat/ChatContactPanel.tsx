import React, { useState } from "react";
import { BaseKey, useCreate, useInvalidate, useList } from "@refinedev/core";
import {
  Avatar,
  Button,
  Card,
  Collapse,
  Flex,
  Form,
  Grid,
  Input,
  Space,
  Typography,
  theme,
} from "antd";
import {
  ArrowLeftOutlined,
  CaretDownOutlined,
  CloseOutlined,
  EditOutlined,
  IdcardOutlined,
  InfoCircleOutlined,
  LeftOutlined,
  PlusOutlined,
  SaveOutlined,
  UserOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import PerfectScrollbar from "react-perfect-scrollbar";
// import ChatAppointments from "./ChatAppointments";
// import ChatOrders from "./ChatOrders";
import { LeadRecord } from "../leads/type";
import { useForm } from "@refinedev/antd";
import { createStyles } from "antd-style";

const { Text, Title } = Typography;
const { Panel } = Collapse;
const { TextArea } = Input;
const { useBreakpoint } = Grid;

const useStyle = createStyles(({ prefixCls, css }) => {
  const cls = `.${prefixCls}`;
  return {
    customCollapse: css`
      border: none;
      border-radius: 0px !important;
      ${cls}-collapse-item {
        margin-bottom: 4px;
        ${cls}-collapse-header {
          border: none;
          background: transparent;
          border-radius: 0px !important;
        }
      }
      ${cls}-collapse-content {
        border-top: none !important;
        padding: 0 !important;
        border-radius: 0px !important;
        ${cls}-collapse-content-box {
          padding: 8px;
        }
      }
    `,
  };
});

interface Props {
  leadId: BaseKey | null;
  lead: LeadRecord | null;
  onClose: () => void;
  onSaved?: () => void;
}

const ChatContactPanel: React.FC<Props> = ({ leadId, onClose }) => {
  const { styles } = useStyle();
  const invalidate = useInvalidate();
  const [noteText, setNoteText] = useState("");
  const [editType, setEditType] = useState<"info" | "note">();

  const screens = useBreakpoint();
  const isMobile = !screens.sm; // < 576px
  const { query: noteListQuery } = useList<any>({
    resource: "lead-notes",
    meta: { join: [{ field: "creator" }] },
    filters: [{ field: "leadId", operator: "eq", value: leadId }],
    sorters: [{ field: "createdAt", order: "desc" }],
  });
  const noteList = noteListQuery?.data?.data ?? [];

  const { formProps, query } = useForm<LeadRecord>({
    action: "edit",
    id: leadId,
    resource: "leads",
    meta: {
      join: [
        { field: "source" },
        { field: "status" },
        { field: "tags" },
        { field: "notes" },
      ],
    },
    onMutationSuccess: () => {
      invalidate({
        resource: "leads",
        invalidates: ["detail"],
      });
      setEditType(undefined);
    },
    redirect: false,
  });

  const leadData = query?.data?.data;

  const { mutate: createNote } = useCreate();

  const handleAddNote = () => {
    if (!noteText.trim() || !leadId) return;
    createNote({
      resource: "lead-notes",
      values: { content: noteText, leadId },
      successNotification: () => {
        setNoteText("");
        setEditType(undefined);
        invalidate({
          resource: "lead-notes",
          invalidates: ["list"],
        });
        return { message: "Đã thêm ghi chú", type: "success" };
      },
    });
  };

  return (
    <Flex vertical gap={0} style={{ height: "100%" }}>
      <Card styles={{ body: { padding: "16px" } }} style={{ borderRadius: 0 }}>
        <Flex justify="space-between">
          <Space>
            {editType === undefined ? (
              isMobile ? (
                <Button
                  type="text"
                  icon={<ArrowLeftOutlined />}
                 onClick={onClose}
                  style={{ padding: 4 }}
                  aria-label="Quay lại"
                />
              ) : (
                <InfoCircleOutlined style={{ marginRight: 8 }} />
              )
            ) : (
              <Button
                icon={<ArrowLeftOutlined />}
                onClick={() => setEditType(undefined)}
                variant="filled"
                type="text"
              />
            )}

            <Title level={5} style={{ flex: 1, marginBottom: 0 }}>
              {editType === undefined
                ? "Thông tin chi tiết"
                : editType === "info"
                ? "Sửa thông tin"
                : "Thêm ghi chú"}
            </Title>
          </Space>
          <Button type="text" icon={<CloseOutlined />} onClick={onClose} />
        </Flex>
      </Card>

      <PerfectScrollbar style={{ flex: 1 }}>
        {editType === undefined ? (
          <Collapse
            defaultActiveKey={["1", "2"]}
            style={{ borderRadius: 0 }}
            expandIcon={({ isActive }) => (
              <CaretDownOutlined rotate={isActive ? 180 : 0} />
            )}
            expandIconPosition="end"
            className={styles.customCollapse}
          >
            <Panel
              header={
                <Space>
                  <IdcardOutlined />
                  <Text strong>Thông tin khách hàng</Text>
                </Space>
              }
              key="1"
            >
              <Flex vertical gap={8}>
                <TextField label="Họ tên" value={leadData?.fullName} />
                <TextField label="Số điện thoại" value={leadData?.phone} />
                <TextField label="Email" value={leadData?.email} />
                <Button
                  color="primary"
                  variant="filled"
                  block
                  onClick={() => setEditType("info")}
                >
                  Sửa thông tin
                </Button>
              </Flex>
            </Panel>
            <Panel
              header={
                <Space>
                  <EditOutlined />
                  <Text strong>Ghi chú chăm sóc</Text>
                </Space>
              }
              key="2"
            >
              {noteList.length > 0 ? (
                <Space direction="vertical" style={{ width: "100%" }}>
                  {noteList.map((note: any) => (
                    <Flex align="start" gap={8} key={note.id}>
                      <Avatar size={26} icon={<UserOutlined />} />
                      <Card
                        size="small"
                        style={{
                          borderRadius: 4,
                          flex: 1,
                        }}
                        styles={{ body: { padding: "6px 12px" } }}
                      >
                        <Text strong>{note.creator?.fullName}</Text>{" "}
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          {dayjs(note.createdAt).format("DD/MM/YYYY HH:mm")}
                        </Text>
                        <br />
                        <Text>{note.content}</Text>
                      </Card>
                    </Flex>
                  ))}
                </Space>
              ) : (
                <Text type="secondary"> Chưa có ghi chú nào.</Text>
              )}
              <Button
                color="primary"
                variant="filled"
                icon={<PlusOutlined />}
                block
                style={{ marginTop: 12 }}
                onClick={() => setEditType("note")}
              >
                Thêm ghi chú
              </Button>
            </Panel>
          </Collapse>
        ) : (
          <Card size="small" style={{ borderRadius: 0, height: "100%" }}>
            {editType === "info" && (
              <Form {...formProps} layout="vertical">
                <Form.Item
                  name="fullName"
                  rules={[
                    { required: true, message: "Họ tên không được để trống" },
                  ]}
                >
                  <Input placeholder="Họ tên" />
                </Form.Item>
                <Form.Item
                  name="phone"
                  rules={[
                    {
                      required: true,
                      message: "Số điện thoại không được để trống",
                    },
                  ]}
                >
                  <Input placeholder="Số điện thoại" />
                </Form.Item>
                <Form.Item
                  name="email"
                  rules={[
                    { required: true, message: "Email không được để trống" },
                  ]}
                >
                  <Input placeholder="Email" />
                </Form.Item>
                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    icon={<SaveOutlined />}
                  >
                    Lưu thông tin
                  </Button>
                </Form.Item>
              </Form>
            )}
            {editType === "note" && (
              <Space direction="vertical" style={{ width: "100%" }}>
                <TextArea
                  rows={2}
                  placeholder="Nhập ghi chú..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  style={{ borderRadius: 8, marginBottom: 12, marginTop: 12 }}
                />
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  block
                  onClick={handleAddNote}
                >
                  Lưu ghi chú
                </Button>
              </Space>
            )}
          </Card>
        )}
      </PerfectScrollbar>
    </Flex>
  );
};

export default ChatContactPanel;

interface TextFieldProps {
  label: string;
  value?: string | null;
}

const TextField = ({ label, value }: TextFieldProps) => {
  return (
    <Flex align="center" gap={6}>
      <Text type="secondary">{label}:</Text>
      <Text type={value ? null : "secondary"}>{value ?? "—"}</Text>
    </Flex>
  );
};
