import { Avatar, Card, List, Typography, theme } from "antd";
import { useApiUrl, useCustom } from "@refinedev/core";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/vi";
import { CustomTag } from "../../../components/ui/tags/CustomTag";
import { Link } from "react-router";

dayjs.extend(relativeTime);
dayjs.locale("vi");

const { Text } = Typography;
const { useToken } = theme;

interface WeeklyLeadItem {
  id: string;
  fullName: string;
  createdAt: string;
  status: { id: string; title: string; color: string } | null;
  source: { id: string; title: string } | null;
}

export const RecentLeadList = () => {
  const apiUrl = useApiUrl();
  const { token } = useToken();

  const { query: weeklyQuery } = useCustom<WeeklyLeadItem[]>({
    url: `${apiUrl}/dashboard/leads/weekly`,
    method: "get",
  });
  const data = weeklyQuery?.data?.data ?? [];
  const isLoading = weeklyQuery.isLoading;

  return (
    <Card
      bordered={false}
      title="Lead mới gần đây"
      loading={isLoading}
      styles={{ body: { maxHeight: 527, overflowY: 'auto' } }}
    >
      <List
        itemLayout="horizontal"
        dataSource={data}
        size="small"
        renderItem={(item) => (
          <List.Item
            actions={[
              item.status && (
                <CustomTag
                  color={item.status.color}
                  style={{ fontWeight: 600 }}
                >
                  {item.status.title.toUpperCase()}
                </CustomTag>
              ),
            ]}
          >
            <List.Item.Meta
              avatar={
                <Avatar
                  style={{ background: token.colorPrimary, fontWeight: 600 }}
                  size={38}
                >
                  {item.fullName?.charAt(0) ?? "?"}
                </Avatar>
              }
              title={<Link to={`/leads/show/${item.id}`}>{item.fullName}</Link>}
              description={
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {`${dayjs(item.createdAt).fromNow()} · ${
                    item.source?.title ?? "—"
                  }`}
                </Text>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );
};
