import React from "react";
import { Avatar, Button, Card, Flex, Grid, Typography } from "antd";
import { ArrowLeftOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons";
import type { Conversation } from "../../types/chat";
import { SidebarIcon } from "../../../../components/icons";
import { CustomTag } from "../../../../components/ui/tags/CustomTag";

const { Text } = Typography;
const { useBreakpoint } = Grid;

interface ThreadHeaderProps {
  conversation: Conversation;
  showContactPanel: boolean;
  onToggleContactPanel: () => void;
  onBack?: () => void;
}

export const ThreadHeader: React.FC<ThreadHeaderProps> = ({
  conversation,
  showContactPanel,
  onToggleContactPanel,
  onBack,
}) => {
  const screens = useBreakpoint();
  const isMobile = !screens.sm; // < 576px
  return (
    <Card
      styles={{ body: { padding: "10px 16px" } }}
      style={{ borderRadius: 0 }}
    >
      <Flex align="center">
        <div style={{ marginRight: 10 }}>
          {isMobile && onBack && (
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={onBack}
              style={{ padding: 4 }}
              aria-label="Quay lại"
            />
          )}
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
  );
};
