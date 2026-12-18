import React from "react";
import { Card, theme } from "antd";
import type { Message, Conversation } from "../../types/chat";
import { MessageBubble } from "./MessageBubble";
import { formatMessageTime } from "../utils/message-helpers";

const { useToken } = theme;

interface MessageItemProps {
  msg: Message;
  conversation: Conversation;
  onSyncAppointment: (msg: Message) => void;
  isNew?: boolean;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  msg,
  conversation,
  onSyncAppointment,
  isNew = false,
}) => {
  const { token } = useToken();
  const isSelf = msg.senderType === "self";
  const showSenderName = conversation.threadType === "group" && !isSelf;

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isSelf ? "flex-end" : "flex-start",
        marginBottom: 8,
        // Slide-in + fade khi là tin mới
        animation: isNew
          ? "msgSlideIn 0.25s cubic-bezier(0.22,1,0.36,1) both"
          : undefined,
        transformOrigin: isSelf ? "right bottom" : "left bottom",
      }}
    >
      <div style={{ maxWidth: "70%" }}>
        <Card
          size="small"
          styles={{
            body: {
              padding: "8px 12px",
              backgroundColor: isSelf ? token.colorPrimaryBg : "transparent",
              wordBreak: "break-word",
            },
          }}
        >
          <MessageBubble
            msg={msg}
            isSelf={isSelf}
            showSenderName={showSenderName}
            onSyncAppointment={onSyncAppointment}
          />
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
};
