import React from "react";
import { Card, Flex, Typography } from "antd";
import type { Conversation, Message } from "../types/chat";
import { ThreadHeader } from "./components/ThreadHeader";
import { MessageList } from "./components/MessageList";
import { MessageInput } from "./components/MessageInput";
import { useAppointmentSync } from "./hooks/useAppointmentSync";

const { Text } = Typography;

interface Props {
  conversation: Conversation | null;
  messages: Message[];
  loading: boolean;
  sending: boolean;
  showContactPanel: boolean;
  onSend: (content: string) => void;
  onToggleContactPanel: () => void;
  onBack?: () => void;
}

const MessageThread: React.FC<Props> = ({
  conversation,
  messages,
  loading,
  sending,
  showContactPanel,
  onSend,
  onToggleContactPanel,
  onBack,
}) => {
  const { syncAppointment } = useAppointmentSync(conversation);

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
          height: "100%",
        }}
      >
        <div style={{ fontSize: 64, marginBottom: 16 }}>
          <img width={164} src="/svg/empty-conversation.svg" alt="empty-conversation" />
        </div>
        <Text style={{ color: "#aaa", fontSize: 22 }}>
          Chưa có cuộc trò chuyện nào
        </Text>
        <Text style={{ color: "#aaa", fontSize: 14 }}>
          Hãy chọn cuộc trò chuyện để bắt đầu
        </Text>
      </div>
    );
  }

  return (
    <Card
      style={{
        background: "transparent",
        flex: 1,
        height: "100%",
      }}
      styles={{
        body: {
          padding: 0,
          height: "100%",
        },
      }}
    >
      <Flex vertical gap={0} style={{ height: "100%", minWidth: 0 }}>
        <ThreadHeader
          conversation={conversation}
          showContactPanel={showContactPanel}
          onToggleContactPanel={onToggleContactPanel}
          onBack={onBack}
        />

        <MessageList
          messages={messages}
          conversation={conversation}
          loading={loading}
          onSyncAppointment={syncAppointment}
        />

        <MessageInput sending={sending} onSend={onSend} />
      </Flex>
    </Card>
  );
};

export default MessageThread;
