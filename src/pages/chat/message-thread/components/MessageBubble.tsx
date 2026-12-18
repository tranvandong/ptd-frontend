import React from "react";
import { Button, Image, Typography } from "antd";
import {
  FileOutlined,
  DownloadOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import type { Message } from "../../types/chat";
import {
  getImageUrl,
  getFileInfo,
  isReminderMessage,
  getReminderTitle,
  getReminderTime,
  parseDisplayContent,
} from "../utils/message-helpers";

const { Text } = Typography;

interface MessageBubbleProps {
  msg: Message;
  isSelf: boolean;
  showSenderName: boolean;
  onSyncAppointment: (msg: Message) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  msg,
  isSelf,
  showSenderName,
  onSyncAppointment,
}) => {
  const imageUrl = getImageUrl(msg);
  const fileInfo = getFileInfo(msg);
  const isReminder = isReminderMessage(msg);

  if (msg.isDeleted) {
    return (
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
    );
  }

  if (imageUrl) {
    return (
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
    );
  }

  if (fileInfo) {
    return (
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
        <FileOutlined style={{ marginRight: 8, color: "#1677ff" }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>{fileInfo.name}</div>
          <div style={{ fontSize: 11, opacity: 0.6 }}>{fileInfo.size}</div>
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
    );
  }

  if (msg.contentType === "sticker") return <span>🏷️ Sticker</span>;
  if (msg.contentType === "video") return <span>🎥 Video</span>;
  if (msg.contentType === "voice") return <span>🎤 Tin nhắn thoại</span>;
  if (msg.contentType === "gif") return <span>GIF</span>;

  if (isReminder) {
    const reminderTime = getReminderTime(msg);
    return (
      <div
        style={{
          padding: "6px 10px",
          borderLeft: "3px solid #FFB74D",
          borderRadius: 6,
          background: "rgba(255,183,77,0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
          <CalendarOutlined style={{ marginRight: 4, color: "#FFB74D" }} />
          <Text style={{ fontSize: 11, fontWeight: 700, color: "#FFB74D" }}>
            Nhắc hẹn
          </Text>
        </div>
        <Text style={{ fontSize: 13 }}>{getReminderTitle(msg)}</Text>
        {reminderTime && (
          <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>
            🕐 {reminderTime}
          </div>
        )}
        <Button
          size="small"
          style={{ marginTop: 6, borderColor: "#FFB74D", color: "#FFB74D" }}
          onClick={() => onSyncAppointment(msg)}
        >
          📅 Đồng bộ lịch
        </Button>
      </div>
    );
  }

  if (showSenderName && !isSelf) {
    return (
      <>
        <Text
          type="secondary"
          style={{ fontSize: 11, display: "block", marginBottom: 2 }}
        >
          {msg.senderName || "Unknown"}
        </Text>
        <span>{parseDisplayContent(msg.content)}</span>
      </>
    );
  }

  return <span>{parseDisplayContent(msg.content)}</span>;
};
