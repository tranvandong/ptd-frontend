import { Card } from "antd";
import { Pie } from "@ant-design/charts";
import { useApiUrl, useCustom } from "@refinedev/core";

interface LeadByStatusItem {
  statusId: string;
  statusName: string;
  isFinal: boolean;
  count: number;
}

export const LeadByStatusChart = () => {
  const apiUrl = useApiUrl();
  const { query: byStatusQuery } = useCustom<LeadByStatusItem[]>({
    url: `${apiUrl}/dashboard/leads/by-status`,
    method: "get",
  });
  const data = byStatusQuery?.data?.data ?? [];
  const isLoading = byStatusQuery.isLoading;

  const config = {
    data,
    angleField: "count",
    colorField: "statusName",
    innerRadius: 0.6,
    label: {
      text: "count",
      style: { fontWeight: "bold" },
    },
    legend: {
      color: {
        title: false,
        position: "right",
        rowPadding: 5,
      },
    },
    tooltip: {
      title: "statusName",
      items: [
        { field: "count", name: "Số lead" },
        {
          field: "isFinal",
          name: "Chốt deal",
          valueFormatter: (v: boolean) => (v ? "✓" : "—"),
        },
      ],
    },
  };

  return (
    <Card bordered={false} title="Lead theo trạng thái" loading={isLoading}>
      <Pie {...config} />
    </Card>
  );
};