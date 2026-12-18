import { Card } from "antd";
import { Column, ColumnConfig } from "@ant-design/charts";
import { useApiUrl, useCustom } from "@refinedev/core";

interface LeadBySourceItem {
  sourceId: string;
  sourceName: string;
  sourceColor: string;
  count: number;
}

export const LeadBySourceChart = () => {
  const apiUrl = useApiUrl();
  const { query: bySourceQuery } = useCustom<LeadBySourceItem[]>({
    url: `${apiUrl}/dashboard/leads/by-source`,
    method: "get",
  });
  const data = bySourceQuery?.data?.data ?? [];
  const isLoading = bySourceQuery.isLoading;

  const config: ColumnConfig = {
    // type: "bar",
    data,
    xField: "sourceName",
    yField: "count",
    colorField: "sourceColor",
    legend: false,

    label: {
      text: (d: LeadBySourceItem) => `${d.count}`,
      textBaseline: "bottom",
    },
    style: {
      radiusTopLeft: 10,
      radiusTopRight: 10,
    },
    axis: {
      x: { title: "Nguồn" },
      y: { title: "Số lead" },
    },
  };

  return (
    <Card bordered={false} title="Lead theo nguồn">
      <Column
        {...config}
        loadingTemplate={SkeletonLoading}
        loading={isLoading}
      />
    </Card>
  );
};

const SkeletonLoading = () => (
  <div style={{ padding: "8px 0" }}>
    <style>{`
      @keyframes skeleton-pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.4; }
      }
      .sk { 
        background: #f0f0f0; 
        border-radius: 4px; 
        animation: skeleton-pulse 1.5s ease-in-out infinite; 
      }
    `}</style>

    <div
      style={{
        display: "flex",
        gap: 10,
        alignItems: "flex-end",
        height: 200,
        paddingLeft: 40,
        paddingBottom: 32,
        position: "relative",
      }}
    >
      {/* Y-axis labels */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 32,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="sk"
            style={{ width: 24, height: 10, animationDelay: `${i * 0.1}s` }}
          />
        ))}
      </div>

      {/* Bars */}
      {[
        { height: "80%", delay: "0s" },
        { height: "25%", delay: "0.1s" },
        { height: "25%", delay: "0.2s" },
        { height: "42%", delay: "0.3s" },
        { height: "32%", delay: "0.4s" },
        { height: "20%", delay: "0.5s" },
        { height: "14%", delay: "0.6s" },
      ].map((bar, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 8,
          }}
        >
          <div
            className="sk"
            style={{
              width: "65%",
              height: bar.height,
              borderRadius: "4px 4px 0 0",
              animationDelay: bar.delay,
            }}
          />
          <div
            className="sk"
            style={{ width: 44, height: 10, animationDelay: bar.delay }}
          />
        </div>
      ))}
    </div>
  </div>
);
