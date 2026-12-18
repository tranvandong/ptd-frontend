import { Show, TextField } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Tag, Typography } from "antd";
import React from "react";
import { Organization } from "./types";
import { DON_VI_TYPE_LABEL } from "./constants";
import { formatDateTime } from "../../helpers/dayjs.helper";

const { Title } = Typography;

const colorType: Record<string, string> = {
  so: "#1677ff",
  truong: "#52c41a",
};

export const OrganizationsShow: React.FC = () => {
  const { result: record, query } = useShow<Organization>({});
  const { isLoading } = query;

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>{"Tên đơn vị"}</Title>
      <TextField value={record?.name} />
      <Title level={5}>{"Loại"}</Title>
      {record?.type && (
        <Tag color={colorType[record.type]}>
          {DON_VI_TYPE_LABEL[record.type] ?? record.type}
        </Tag>
      )}
      <Title level={5}>{"Đơn vị cha"}</Title>
      <TextField value={record?.parent?.name ?? "-"} />
      <Title level={5}>{"Điện thoại"}</Title>
      <TextField value={record?.phone ?? "-"} />
      <Title level={5}>{"Email"}</Title>
      <TextField value={record?.email ?? "-"} />
      <Title level={5}>{"Địa chỉ"}</Title>
      <TextField value={record?.address ?? "-"} />
      <Title level={5}>{"Path"}</Title>
      <TextField value={record?.path ?? "-"} />
      <Title level={5}>{"Ngày tạo"}</Title>
      <TextField value={record?.createdAt ? formatDateTime(record.createdAt) : "-"} />
      <Title level={5}>{"Cập nhật lần cuối"}</Title>
      <TextField value={record?.updatedAt ? formatDateTime(record.updatedAt) : "-"} />
    </Show>
  );
};
