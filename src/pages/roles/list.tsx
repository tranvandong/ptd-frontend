import { List, EditButton, ShowButton, DeleteButton, useTable } from "@refinedev/antd";
import { BaseRecord } from "@refinedev/core";
import { Table, Space, theme } from "antd";
import { useState } from "react";
import { Role } from "../../types/auth.type";

export const RolesList = () => {
     const { tableProps } = useTable({
    syncWithLocation: true,
  });

  return (
    <List title={"Vai trò"}>
      <Table {...tableProps} rowKey="id">
        <Table.Column dataIndex="title" title={"Tên vai trò"} />
        <Table.Column
          dataIndex="permissions"
          title={"Quyền truy cập"}
          width={"70%"}
          render={(_, record: Role) =>
              <PermissionMore permissions={record.permissions} />
          }
        />
        <Table.Column
          title={"Actions"}
          dataIndex="actions"
          render={(_, record: BaseRecord) => (
            <Space>
              <EditButton hideText size="small" recordItemId={record.id} />
              <ShowButton hideText size="small" recordItemId={record.id} />
              <DeleteButton hideText size="small" recordItemId={record.id} />
            </Space>
          )}
        />
      </Table>
    </List>
  );;
};

const { useToken } = theme;

function PermissionMore({ permissions }: { permissions: Array<string> }) {
  const showNumber = 8;
  const number = permissions.length - showNumber;
  const [isShowAll, setIsShowAll] = useState(false);
  const { token } = useToken();

  const permissionItemStyles = {
    paddingLeft: '0.5rem',
    paddingRight: '0.5rem',
    margin: '4px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: token.colorBorder,
    borderRadius: '4px',
  }

  const permissionActionStyles = {
    display: 'inline-block',
    paddingLeft: '0.75rem',
    paddingRight: '0.75rem',
    margin: '0.375rem',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: token.colorPrimaryBorder,
    cursor: 'pointer',
    borderRadius: '4px',
    color: token.colorPrimary,
  }
  return (
    <div className="permission-more">
      {permissions.map((p: string, index: number) => (
        <div
          style={{
            ...permissionItemStyles,
            display: index < showNumber || isShowAll ? "inline-block" : "none",
          }}
        >
          {p}
        </div>
      ))}
      {number > 0 && (
        <div
          onClick={() => setIsShowAll((prev) => !prev)}
          style={permissionActionStyles}
        >
          {!isShowAll ? `+ ${number}` : "-"}
        </div>
      )}
    </div>
  );
}