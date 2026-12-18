import { Card } from "antd";
import { Bar } from "@ant-design/charts";
import { useApiUrl, useCustom } from "@refinedev/core";

interface LeadBySaleItem {
  saleId: string;
  saleName: string;
  count: number;
}

export const LeadBySaleChart = () => {
  const apiUrl = useApiUrl();
  const { query: bySaleQuery } = useCustom<LeadBySaleItem[]>({
    url: `${apiUrl}/dashboard/leads/by-sale`,
    method: "get",
  });
  const data = bySaleQuery?.data?.data ?? [];
  const isLoading = bySaleQuery.isLoading;

  const config = {
    data,
    xField: "saleName",
    yField: "count",
    scale: {
      y: { range: [0, 1] },
    },
    style: {
      maxWidth: 30,
    },
    axis: {
      x: { position: "left", title: "Sale" },
      y: { title: "Số lead" },
    },
    tooltip: {
      title: "saleName",
      items: [{ field: "count", name: "Số lead" }],
    },
  };

  return (
    <Card bordered={false} title="Lead theo sale" loading={isLoading}>
      <Bar {...config} />
    </Card>
  );
};