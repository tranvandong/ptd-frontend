import React, { useMemo } from "react";
import { BaseOption, HttpError, useList } from "@refinedev/core";
import {
  Avatar,
  Badge,
  Card,
  Flex,
  Input,
  Select,
  SelectProps,
  Spin,
  Tag,
  theme,
  Typography,
} from "antd";
import { TeamOutlined, UserOutlined, SearchOutlined } from "@ant-design/icons";
import PerfectScrollbar from "react-perfect-scrollbar";
import { Conversation, ZaloAccount } from "./types/chat";
import { useSelect } from "@refinedev/antd";
import dayjs from "../../helpers/dayjs.helper";
import { useChat } from "./hooks/useChat";

const { Text } = Typography;
const { useToken } = theme;

interface Props {
  conversations: Conversation[];
  selectedId: string | null;
  loading: boolean;
  search: string;
  onSearch: (value: string) => void;
  onSelect: (id: string) => void;
  onFilterAccount: (accountId: string | null) => void;
}

function lastMessagePreview(conv: Conversation): string {
  const msg = conv.messages?.[0];
  if (!msg) return "";
  if (msg.isDeleted) return "(đã thu hồi)";
  const prefix = msg.senderType === "self" ? "Bạn: " : "";

  switch (msg.contentType) {
    case "image":
      return prefix + "📷 Hình ảnh";
    case "sticker":
      return prefix + "🏷️ Sticker";
    case "video":
      return prefix + "🎥 Video";
    case "voice":
      return prefix + "🎤 Tin nhắn thoại";
    case "gif":
      return prefix + "GIF";
    case "file":
      return prefix + "📎 Tệp đính kèm";
    case "link":
      return prefix + "🔗 Liên kết";
  }

  if (msg.content) {
    try {
      const p = JSON.parse(msg.content);
      if (p.action === "msginfo.actionlist" && p.title)
        return prefix + "📅 " + p.title.slice(0, 50);
    } catch {
      /* not JSON */
    }
  }

  const text = msg.content || "";
  return prefix + (text.length > 50 ? text.slice(0, 50) + "..." : text);
}

const ConversationList: React.FC<Props> = ({
  conversations,
  selectedId,
  loading,
  search,
  onSearch,
  onSelect,
  onFilterAccount,
}) => {
  const { token } = useToken();
  const { accountFilter } = useChat();
  const { selectProps } = useSelect<ZaloAccount, HttpError, ZaloAccount>({
    resource: "zalo-accounts",
    optionValue: "id",
    optionLabel: (zaloAccount) =>
      zaloAccount.displayName || zaloAccount.zaloUid || zaloAccount.id,
  });

  return (
    <Card
      styles={{ body: { padding: "16px 0px 8px 0px", height: "100%" } }}
      style={{ height: "100%", borderRadius: 0 }}
    >
      <Flex vertical style={{ height: "100%" }}>
        {/* Filters */}
        <Flex vertical gap={8} style={{ padding: 8 }}>
          <Select
            {...(selectProps as unknown as SelectProps<string>)}
            placeholder="Tất cả Zalo"
            value={accountFilter}
            onChange={(val) => onFilterAccount(val ?? null)}
          />
          <Input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Tìm kiếm..."
            prefix={<SearchOutlined />}
            allowClear
          />
        </Flex>

        {/* List */}
        <PerfectScrollbar
         options={{ suppressScrollX: true }}
          style={{ flex: 1, padding: "8px", overflowX: "hidden" }}
        >
          {loading && (
            <div style={{ padding: "16px", textAlign: "center" }}>
              <Spin size="small" />
            </div>
          )}

          {!loading && conversations.length === 0 && (
            <div
              style={{ padding: "32px", textAlign: "center", color: "#aaa" }}
            >
              Chưa có cuộc trò chuyện nào
            </div>
          )}
          <Flex vertical gap={8}>
            {conversations.map((conv) => {
              const isActive = conv.id === selectedId;
              const hasUnread = conv.unreadCount > 0 && !isActive;
              const name =
                conv.threadType === "group"
                  ? conv.lead?.fullName || "Nhóm"
                  : conv.lead?.fullName || "Unknown";

              return (
                <div
                  key={conv.id}
                  onClick={() => onSelect(conv.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "12px",
                    cursor: "pointer",
                    backgroundColor: isActive
                      ? token.colorPrimaryBg
                      : "transparent",
                    transition: "background 0.15s",
                    borderRadius: 4,
                  }}
                >
                  <div style={{ marginRight: 10, flexShrink: 0 }}>
                    {conv.threadType === "group" ? (
                      <Avatar
                        icon={<TeamOutlined />}
                        style={{ backgroundColor: "#ccc" }}
                      />
                    ) : conv.lead?.avatarUrl ? (
                      <Avatar src={conv.lead.avatarUrl} />
                    ) : (
                      <Avatar
                        icon={<UserOutlined />}
                        style={{ backgroundColor: "#ccc" }}
                      />
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 4 }}
                    >
                      <Text
                        strong={hasUnread}
                        ellipsis
                        style={{ flex: 1, fontSize: 13 }}
                      >
                        {name}
                      </Text>
                      {conv.threadType === "group" && (
                        <Tag
                          color="blue"
                          style={{ fontSize: 10, padding: "0 4px", margin: 0 }}
                        >
                          Nhóm
                        </Tag>
                      )}
                      <Text
                        style={{ fontSize: 11, color: "#aaa", flexShrink: 0 }}
                      >
                        {dayjs(conv.lastMessageAt).fromNow()}
                      </Text>
                    </div>

                    <div
                      style={{ display: "flex", alignItems: "center", gap: 4 }}
                    >
                      <Text
                        ellipsis
                        style={{
                          flex: 1,
                          fontSize: 12,
                          color: "#888",
                          fontWeight: hasUnread ? 500 : 400,
                        }}
                      >
                        {lastMessagePreview(conv)}
                      </Text>
                      {conv.zaloAccount?.displayName && (
                        <Text
                          style={{
                            fontSize: 10,
                            color: "#bbb",
                            flexShrink: 0,
                            maxWidth: 60,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {conv.zaloAccount.displayName}
                        </Text>
                      )}
                      {conv.unreadCount > 0 && (
                        <Badge
                          count={conv.unreadCount}
                          size="small"
                          overflowCount={9}
                          style={{ padding: "0 4px" }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </Flex>
        </PerfectScrollbar>
      </Flex>
    </Card>
  );
};

export default ConversationList;
