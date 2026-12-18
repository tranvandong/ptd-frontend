import React, { useEffect, useRef, useState, useCallback } from "react";
import PerfectScrollbar from "react-perfect-scrollbar";
import { Spin } from "antd";
import type { Message } from "../../types/chat";
import type { Conversation } from "../../types/chat";
import { MessageItem } from "./MessageItem";

interface MessageListProps {
  messages: Message[];
  conversation: Conversation;
  loading: boolean;
  onSyncAppointment: (msg: Message) => void;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  conversation,
  loading,
  onSyncAppointment,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [newMessageId, setNewMessageId] = useState<string | null>(null);

  // Đổi conversation
  useEffect(() => {
    setNewMessageId(null);
  }, []);

  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    containerRef.current.scrollTop = containerRef.current.scrollHeight;
  });

  return (
    <div
      ref={wrapperRef}
      style={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <PerfectScrollbar
        containerRef={(ref) => {
          containerRef.current = ref;
        }}
        options={{ suppressScrollX: true }}
        style={{ flex: 1, padding: "12px" }}
      >
        <style>{`
          @keyframes msgSlideIn {
            from { opacity: 0; transform: translateY(10px) scale(0.97); }
            to   { opacity: 1; transform: translateY(0) scale(1); }
          }
        `}</style>

        {loading && (
          <div style={{ textAlign: "center", marginBottom: 8 }}>
            <Spin size="small" />
          </div>
        )}

        {messages.map((msg) => (
          <MessageItem
            key={msg.id}
            msg={msg}
            conversation={conversation}
            onSyncAppointment={onSyncAppointment}
            isNew={msg.id === newMessageId}
          />
        ))}

        {!loading && messages.length === 0 && (
          <div style={{ textAlign: "center", padding: 32, color: "#aaa" }}>
            Chưa có tin nhắn
          </div>
        )}
      </PerfectScrollbar>
    </div>
  );
};
