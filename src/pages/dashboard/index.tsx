import { Col, Row } from "antd";
import {
  LeadBySaleChart,
  LeadBySourceChart,
  LeadByStatusChart,
  RecentLeadList,
  SummaryStatisticCards,
} from "./components";

export const DashboardPage = () => {
  return (
    <Row gutter={[16, 16]}>
      <SummaryStatisticCards />
      <Col span={12}>
        <LeadBySourceChart />
      </Col>
      <Col span={12}>
        <LeadByStatusChart />
      </Col>
      <Col span={12}>
        <LeadBySaleChart />
      </Col>
      <Col span={12}>
        <RecentLeadList />
      </Col>
    </Row>
  );
};
