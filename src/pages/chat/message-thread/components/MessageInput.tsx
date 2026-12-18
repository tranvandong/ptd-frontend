import React, { useState } from "react";
import { Button, Card, Flex, Input } from "antd";
import { SendOutlined } from "@ant-design/icons";

const { TextArea } = Input;

interface MessageInputProps {
  sending: boolean;
  onSend: (content: string) => void;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  sending,
  onSend,
}) => {
  const [inputText, setInputText] = useState("");

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;
    onSend(text);
    setInputText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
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
  );
};
