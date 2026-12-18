import {
  CheckCircleOutlined,
  QuestionCircleOutlined,
  TeamOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import { Card, Col, Flex, Row, Spin, Typography } from "antd";
import { useApiUrl, useCustom } from "@refinedev/core";

const { Title, Text } = Typography;

interface LeadSummary {
  total: number;
  newToday: number;
  closedDeal: number;
  unassigned: number;
}

interface StatisticCardProps {
  label: string;
  value?: number;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  loading?: boolean;
}

function StatisticCard({
  label,
  value,
  icon,
  iconBg,
  iconColor,
  loading,
}: StatisticCardProps) {
  return (
    <Card bordered={false}>
      <Flex justify="space-between" align="center">
        <div>
          <Text type="secondary">{label}</Text>
          <Title level={2} style={{ margin: 0 }}>
            {loading ? <Spin size="small" /> : value ?? 0}
          </Title>
        </div>
        <Flex
          align="center"
          justify="center"
          style={{
            width: 46,
            height: 46,
            borderRadius: "20%",
            backgroundColor: iconBg,
            flexShrink: 0,
          }}
        >
          <span style={{ color: iconColor, fontSize: 20 }}>{icon}</span>
        </Flex>
      </Flex>
    </Card>
  );
}

export const SummaryStatisticCards = () => {
  const apiUrl = useApiUrl();
  const { query: summaryQuery } = useCustom<LeadSummary>({
    url: `${apiUrl}/dashboard/leads/summary`,
    method: "get",
  });
  const summary = summaryQuery?.data?.data;
  const isLoading = summaryQuery.isLoading;

  const cards: StatisticCardProps[] = [
    {
      label: "Tổng số lead",
      value: summary?.total,
      icon: <TeamOutlined />,
      iconBg: "rgb(230, 244, 255)",
      iconColor: "rgb(22, 119, 255)",
    },
    {
      label: "Lead mới hôm nay",
      value: summary?.newToday,
      icon: <UserAddOutlined />,
      iconBg: "rgb(230, 255, 236)",
      iconColor: "rgb(22, 199, 83)",
    },
    {
      label: "Đã chốt deal",
      value: summary?.closedDeal,
      icon: <CheckCircleOutlined />,
      iconBg: "rgb(255, 247, 230)",
      iconColor: "rgb(250, 173, 20)",
    },
    {
      label: "Chưa phân bổ",
      value: summary?.unassigned,
      icon: <QuestionCircleOutlined />,
      iconBg: "rgb(255, 236, 230)",
      iconColor: "rgb(255, 77, 79)",
    },
  ];

  return (
    <>
      {cards.map((card) => (
        <Col span={6} key={card.label}>
          <StatisticCard {...card} loading={isLoading} />
        </Col>
      ))}
    </>
  );
};
