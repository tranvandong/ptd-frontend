import { BellOutlined, TeamOutlined, CheckOutlined } from "@ant-design/icons";
import {
  Badge,
  Button,
  List,
  Popover,
  Typography,
  Avatar,
  Divider,
  theme,
  Empty,
} from "antd";
import { useApiUrl, useCustom, useCustomMutation } from "@refinedev/core";
import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/vi";

dayjs.extend(relativeTime);
dayjs.locale("vi");

const { Text } = Typography;
const { useToken } = theme;

// ─── Types ────────────────────────────────────────────────────────────────────

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  data?: {
    leadCount?: number;
    assignedByName?: string;
  };
}

// ─── Icon theo type ───────────────────────────────────────────────────────────

const NotificationIcon = ({ type }: { type: string }) => {
  const { token } = useToken();

  const map: Record<
    string,
    { icon: React.ReactNode; bg: string; color: string }
  > = {
    LEAD_ASSIGNED: {
      icon: <TeamOutlined />,
      bg: token.colorPrimaryBg,
      color: token.colorPrimary,
    },
  };

  const config = map[type] ?? {
    icon: <BellOutlined />,
    bg: token.colorBgTextHover,
    color: token.colorTextSecondary,
  };

  return (
    <Avatar
      size={36}
      icon={config.icon}
      style={{ background: config.bg, color: config.color, flexShrink: 0 }}
    />
  );
};

// ─── Notification Item ────────────────────────────────────────────────────────

const NotificationItem = ({
  item,
  onRead,
}: {
  item: Notification;
  onRead: (id: string) => void;
}) => {
  const { token } = useToken();

  return (
    <List.Item
      style={{
        padding: "10px 16px",
        cursor: "pointer",
        background: item.isRead ? "transparent" : token.colorPrimaryBg,
        transition: "background 0.2s",
      }}
      onClick={() => !item.isRead && onRead(item.id)}
    >
      <List.Item.Meta
        avatar={<NotificationIcon type={item.type} />}
        title={
          <Text
            style={{
              fontSize: 14,
              fontWeight: item.isRead ? 400 : 600,
              lineHeight: 1.4,
            }}
          >
            {item.title}
          </Text>
        }
        description={
          <div>
            <Text
              type="secondary"
              style={{ fontSize: 13, display: "block", lineHeight: 1.3 }}
            >
              {item.body}
            </Text>
            <Text
              type="secondary"
              style={{ fontSize: 11, marginTop: 2, display: "block" }}
            >
              {dayjs(item.createdAt).fromNow()}
            </Text>
          </div>
        }
      />
      {!item.isRead && (
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: token.colorPrimary,
            flexShrink: 0,
            marginLeft: 8,
          }}
        />
      )}
    </List.Item>
  );
};

// ─── Notification Popover Content ─────────────────────────────────────────────

interface NotificationContentProps {
  onClose: () => void;
  liveNotifications: Notification[]; // ← lifted in
  onUnreadRefetch: () => void; // ← so content can trigger badge refresh
}

const NotificationContent = ({
  liveNotifications,
  onUnreadRefetch,
}: NotificationContentProps) => {
  const apiUrl = useApiUrl();

  const { query: listQuery } = useCustom<{
    data: Notification[];
    total: number;
  }>({
    url: `${apiUrl}/notifications`,
    method: "get",
  });

  const notifications = useMemo(() => {
    const apiItems = listQuery?.data?.data?.data ?? [];
    const apiIds = new Set(apiItems.map((n) => n.id));
    const dedupedLive = liveNotifications.filter((n) => !apiIds.has(n.id));
    return [...dedupedLive, ...apiItems];
  }, [liveNotifications, listQuery?.data?.data?.data]);
  const isLoading = listQuery?.isLoading;

  const { mutate: markRead } = useCustomMutation({
    mutationOptions: {
      onSuccess() {
        listQuery.refetch();
        onUnreadRefetch(); // ← update badge in parent
      },
    },
  });

  const { mutate: markAllRead } = useCustomMutation({
    mutationOptions: {
      onSuccess() {
        listQuery.refetch();
        onUnreadRefetch(); // ← update badge in parent
      },
    },
  });

  const handleMarkRead = (id: string) => {
    markRead({
      url: `${apiUrl}/notifications/${id}/read`,
      method: "patch",
      values: {},
    });
  };

  const handleMarkAllRead = () => {
    markAllRead({
      url: `${apiUrl}/notifications/read-all`,
      method: "patch",
      values: {},
    });
  };

  return (
    <div style={{ width: 340 }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "12px 16px 8px",
        }}
      >
        <Text strong style={{ fontSize: 15 }}>
          Thông báo
        </Text>
        <Button
          type="link"
          size="small"
          icon={<CheckOutlined />}
          onClick={handleMarkAllRead}
          style={{ paddingRight: 0, fontSize: 13 }}
        >
          Đọc tất cả
        </Button>
      </div>

      <Divider style={{ margin: 0 }} />

      {/* List */}
      {notifications.length === 0 && !isLoading ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Không có thông báo"
          style={{ padding: "24px 0" }}
        />
      ) : (
        <List
          loading={isLoading}
          dataSource={notifications}
          style={{ maxHeight: 400, overflowY: "auto" }}
          renderItem={(item) => (
            <NotificationItem
              key={item.id}
              item={item}
              onRead={handleMarkRead}
            />
          )}
        />
      )}
    </div>
  );
};

// ─── Bell Button ──────────────────────────────────────────────────────────────

export const NotificationBell = () => {
  const apiUrl = useApiUrl();
  const [open, setOpen] = useState(false);

  // ── Lifted state ──────────────────────────────────────────────────────────
  const [liveNotifications, setLiveNotifications] = useState<Notification[]>(
    [],
  );

  const { query: unreadQuery } = useCustom<{ count: number }>({
    url: `${apiUrl}/notifications/unread-count`,
    method: "get",
    // queryOptions: { refetchInterval: 30_000 },
  });
  const unreadCount = unreadQuery?.data?.data?.count ?? 0;

  // ── SSE token + connection (was inside NotificationContent) ───────────────
  const { query: sseTokenQuery } = useCustom<{
    sseToken: string;
    sseTokenExpiresAt: string;
  }>({
    url: `${apiUrl}/notifications/sse-token`,
    method: "get",
    // queryOptions: {
    //   retry(failureCount) {
    //     if (failureCount > 3) return false;
    //   },
    // },
  });
  const sseToken = sseTokenQuery.data?.data?.sseToken;

  // biome-ignore lint/correctness/useExhaustiveDependencies: <"unnecessary-dependency">
  useEffect(() => {
    if (!sseToken || sseTokenQuery.failureCount > 3) return;

    const eventSource = new EventSource(
      `${apiUrl}/notifications/stream?token=${sseToken}`,
    );

    eventSource.onmessage = (event) => {
      const newItem: Notification = JSON.parse(event.data);
      setLiveNotifications((prev) => [newItem, ...prev]);
      unreadQuery.refetch(); // keep badge in sync on new push
    };

    eventSource.onerror = (err) => {
      console.error("SSE error:", err);
      eventSource.close();
      // sseTokenQuery.refetch();
    };

    return () => {
      eventSource.close();
    };
  }, [sseToken, apiUrl, sseTokenQuery.failureCount]);

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger="click"
      placement="bottomRight"
      arrow={false}
      styles={{ body: { padding: 0, borderRadius: 12, overflow: "hidden" } }}
      content={
        <NotificationContent
          onClose={() => setOpen(false)}
          liveNotifications={liveNotifications} // ← passed down
          onUnreadRefetch={unreadQuery.refetch} // ← passed down
        />
      }
    >
      <Badge count={unreadCount} size="small" offset={[-2, 2]}>
        <Button
          shape="circle"
          icon={<BellOutlined />}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        />
      </Badge>
    </Popover>
  );
};
