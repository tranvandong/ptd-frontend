import React, { useRef, useEffect, useState } from "react";
import { useCreate } from "@refinedev/core";
import {
  Avatar,
  Button,
  Card,
  Flex,
  Image,
  Input,
  Modal,
  Spin,
  Typography,
  message as antMessage,
  theme,
} from "antd";
import {
  TeamOutlined,
  UserOutlined,
  SendOutlined,
  FileOutlined,
  DownloadOutlined,
  CalendarOutlined,
  ContactsOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
import type { Conversation, Message } from "./types/chat";
import { SidebarIcon } from "../../components/icons";
import { CustomTag } from "../../components/ui/tags/CustomTag";

const { Text } = Typography;
const { TextArea } = Input;
const { useToken } = theme;

interface Props {
  conversation: Conversation | null;
  messages: Message[];
  loading: boolean;
  sending: boolean;
  showContactPanel: boolean;
  onSend: (content: string) => void;
  onToggleContactPanel: () => void;
}

function formatMessageTime(d: string): string {
  return new Date(d).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getImageUrl(msg: Message): string | null {
  if (msg.contentType === "image" && msg.content) {
    if (msg.content.startsWith("http")) return msg.content;
    try {
      const p = JSON.parse(msg.content);
      return p.href || p.thumb || p.hdUrl || null;
    } catch {
      /* */
    }
  }
  if (msg.content?.startsWith("{")) {
    try {
      const p = JSON.parse(msg.content);
      const href = p.href || p.thumb || "";
      if (href && /\.(jpg|jpeg|png|webp|gif)/i.test(href)) return href;
      if (href && href.includes("zdn.vn") && !p.params?.includes("fileExt"))
        return href;
    } catch {
      /* */
    }
  }
  return null;
}

function getFileInfo(
  msg: Message,
): { name: string; size: string; href: string } | null {
  if (!msg.content?.startsWith("{")) return null;
  try {
    const p = JSON.parse(msg.content);
    const params =
      typeof p.params === "string" ? JSON.parse(p.params) : p.params;
    if (params?.fileExt || params?.fType === 1) {
      const bytes = parseInt(params.fileSize || "0");
      const size =
        bytes > 1048576
          ? `${(bytes / 1048576).toFixed(1)} MB`
          : `${Math.round(bytes / 1024)} KB`;
      return {
        name: p.title || `file.${params.fileExt || "unknown"}`,
        size,
        href: p.href || "",
      };
    }
  } catch {
    /* */
  }
  return null;
}

function parseDisplayContent(content: string | null): string {
  if (!content) return "";
  if (!content.startsWith("{")) return content;
  try {
    const p = JSON.parse(content);
    if (p.title && p.href) return `🔗 ${p.title}`;
    if (p.title) return p.title;
    if (p.href) return `🔗 ${p.description || p.href}`;
    return content;
  } catch {
    return content;
  }
}

function isReminderMessage(msg: Message): boolean {
  if (!msg.content) return false;
  try {
    const p = JSON.parse(msg.content);
    return p.action === "msginfo.actionlist";
  } catch {
    return false;
  }
}

function getReminderTitle(msg: Message): string {
  try {
    return JSON.parse(msg.content!).title || "";
  } catch {
    return msg.content || "";
  }
}

function getReminderTime(msg: Message): string | null {
  try {
    const p = JSON.parse(msg.content!);
    const params =
      typeof p.params === "string" ? JSON.parse(p.params) : p.params;
    for (const h of params?.highLightsV2 || []) {
      if (h.ts > 1e12)
        return new Date(h.ts).toLocaleString("vi-VN", {
          weekday: "long",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
    }
  } catch {
    /* */
  }
  return null;
}

const MessageThread: React.FC<Props> = ({
  conversation,
  messages,
  loading,
  sending,
  showContactPanel,
  onSend,
  onToggleContactPanel,
}) => {
  const { token } = useToken();
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { mutate: createAppointment } = useCreate();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSend(inputText);
    setInputText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const syncAppointment = (msg: Message) => {
    if (!conversation?.lead?.id) {
      antMessage.error("Không có thông tin khách hàng");
      return;
    }
    try {
      const p = JSON.parse(msg.content!);
      const params =
        typeof p.params === "string" ? JSON.parse(p.params) : p.params;
      let appointmentDate: string | null = null;
      for (const h of params?.highLightsV2 || []) {
        if (h.ts > 1e12) {
          appointmentDate = new Date(h.ts).toISOString();
          break;
        }
      }
      if (!appointmentDate) {
        antMessage.warning("Không tìm thấy thời gian hẹn");
        return;
      }
      createAppointment(
        {
          resource: "appointments",
          values: {
            contactId: conversation.lead.id,
            appointmentDate,
            appointmentTime: new Date(appointmentDate).toLocaleTimeString(
              "vi-VN",
              {
                hour: "2-digit",
                minute: "2-digit",
              },
            ),
            type: "tai_kham",
            notes: `[Zalo] ${p.title || ""}`,
          },
        },
        {
          onSuccess: () =>
            antMessage.success("Đã đồng bộ lịch hẹn thành công!"),
          onError: () => antMessage.error("Đồng bộ thất bại"),
        },
      );
    } catch {
      antMessage.error("Đồng bộ thất bại");
    }
  };

  // Empty state
  if (!conversation) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          color: "#aaa",
          backgroundImage: `url(/svg/empty-conversation.svg)`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          backgroundSize: "contain",
        }}
      >
        <div style={{ fontSize: 64, marginBottom: 16 }}>
          <img src="/svg/empty-conversation.svg" alt="empty-conversation" />
        </div>
        <Text style={{ color: "#aaa", fontSize: 16 }}>
          Chọn cuộc trò chuyện
        </Text>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        flex: 1,
        minWidth: 300,
      }}
    >
      {/* Header */}
      <Card
        styles={{ body: { padding: "10px 16px" } }}
        style={{ borderRadius: 0 }}
      >
        <Flex align="center">
          <div style={{ marginRight: 10 }}>
            {conversation.threadType === "group" ? (
              <Avatar icon={<TeamOutlined />} />
            ) : conversation.lead?.avatarUrl ? (
              <Avatar src={conversation.lead.avatarUrl} />
            ) : (
              <Avatar icon={<UserOutlined />} />
            )}
          </div>
          <div style={{ flex: 1 }}>
            <Text strong style={{ display: "block", fontSize: 14 }}>
              {conversation.lead?.fullName || "Unknown"}
            </Text>
            <Text style={{ fontSize: 12, color: "#aaa", marginRight: 4 }}>
              {conversation.zaloAccount?.displayName || "Zalo"}
            </Text>
            {conversation?.lead?.status !== null && (
              <CustomTag color={conversation.lead?.status?.color}>
                {conversation.lead?.status?.title}
              </CustomTag>
            )}
          </div>
          <Button
            type={showContactPanel ? "primary" : "text"}
            icon={<SidebarIcon />}
            onClick={onToggleContactPanel}
          />
        </Flex>
      </Card>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "12px" }}>
        {loading && (
          <div style={{ textAlign: "center", marginBottom: 8 }}>
            <Spin size="small" />
          </div>
        )}

        {messages.map((msg) => {
          const isSelf = msg.senderType === "self";
          const imageUrl = getImageUrl(msg);
          const fileInfo = getFileInfo(msg);
          const isReminder = isReminderMessage(msg);

          return (
            <div
              key={msg.id}
              style={{
                display: "flex",
                justifyContent: isSelf ? "flex-end" : "flex-start",
                marginBottom: 8,
              }}
            >
              <div style={{ maxWidth: "70%" }}>
                <Card
                  size="small"
                  styles={{
                    body: {
                      padding: "8px 12px",
                      backgroundColor: isSelf
                        ? token.colorPrimaryBg
                        : "transparent",
                      wordBreak: "break-word",
                    },
                  }}
                >
                  {conversation.threadType === "group" && !isSelf && (
                    <Text
                      type="secondary"
                      style={{
                        fontSize: 11,
                        display: "block",
                        marginBottom: 2,
                      }}
                    >
                      {msg.senderName || "Unknown"}
                    </Text>
                  )}
                  {msg.isDeleted ? (
                    <Text
                      style={{
                        textDecoration: "line-through",
                        fontStyle: "italic",
                        opacity: 0.6,
                        color: isSelf ? "#fff" : undefined,
                      }}
                    >
                      {msg.content || "(tin nhắn)"}{" "}
                      <span style={{ fontSize: 11 }}>(đã thu hồi)</span>
                    </Text>
                  ) : imageUrl ? (
                    <Image
                      src={imageUrl}
                      width={240}
                      alt="Preview"
                      preview={{
                        scaleStep: 0.1,
                        maxScale: 5,
                        minScale: 0.5,
                        src: imageUrl,
                        mask: <></>,
                      }}
                    />
                  ) : fileInfo ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        padding: "4px 8px",
                        borderRadius: 8,
                        background: "rgba(0,242,255,0.05)",
                        border: "1px solid rgba(0,242,255,0.1)",
                      }}
                    >
                      <FileOutlined
                        style={{ marginRight: 8, color: "#1677ff" }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>
                          {fileInfo.name}
                        </div>
                        <div style={{ fontSize: 11, opacity: 0.6 }}>
                          {fileInfo.size}
                        </div>
                      </div>
                      {fileInfo.href && (
                        <Button
                          type="text"
                          size="small"
                          icon={<DownloadOutlined />}
                          onClick={() => window.open(fileInfo.href, "_blank")}
                        />
                      )}
                    </div>
                  ) : msg.contentType === "sticker" ? (
                    <span>🏷️ Sticker</span>
                  ) : msg.contentType === "video" ? (
                    <span>🎥 Video</span>
                  ) : msg.contentType === "voice" ? (
                    <span>🎤 Tin nhắn thoại</span>
                  ) : msg.contentType === "gif" ? (
                    <span>GIF</span>
                  ) : isReminder ? (
                    <div
                      style={{
                        padding: "6px 10px",
                        borderLeft: "3px solid #FFB74D",
                        borderRadius: 6,
                        background: "rgba(255,183,77,0.08)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          marginBottom: 4,
                        }}
                      >
                        <CalendarOutlined
                          style={{ marginRight: 4, color: "#FFB74D" }}
                        />
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#FFB74D",
                          }}
                        >
                          Nhắc hẹn
                        </Text>
                      </div>
                      <Text style={{ fontSize: 13 }}>
                        {getReminderTitle(msg)}
                      </Text>
                      {getReminderTime(msg) && (
                        <div
                          style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}
                        >
                          🕐 {getReminderTime(msg)}
                        </div>
                      )}
                      <Button
                        size="small"
                        style={{
                          marginTop: 6,
                          borderColor: "#FFB74D",
                          color: "#FFB74D",
                        }}
                        onClick={() => syncAppointment(msg)}
                      >
                        📅 Đồng bộ lịch
                      </Button>
                    </div>
                  ) : (
                    <span>{parseDisplayContent(msg.content)}</span>
                  )}

                  <div
                    style={{
                      fontSize: 10,
                      marginTop: 2,
                      opacity: 0.65,
                      textAlign: isSelf ? "right" : "left",
                    }}
                  >
                    {formatMessageTime(msg.sentAt)}
                  </div>
                </Card>
              </div>
            </div>
          );
        })}

        {!loading && messages.length === 0 && (
          <div style={{ textAlign: "center", padding: 32, color: "#aaa" }}>
            Chưa có tin nhắn
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <Card size="small" style={{ borderRadius: 0 }}>
        <Flex gap={4} align="center">
          <TextArea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Nhập tin nhắn..."
            autoSize={{ minRows: 1, maxRows: 3 }}
            size="large"
            style={{ flex: 1 }}
            variant="borderless"
          />
          <Button
            type="primary"
            icon={<SendOutlined />}
            loading={sending}
            disabled={!inputText.trim()}
            onClick={handleSend}
          />
        </Flex>
      </Card>
    </div>
  );
};

export default MessageThread;
