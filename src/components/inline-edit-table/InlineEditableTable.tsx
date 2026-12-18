import React, { useState } from "react";
import {
  DeleteButton,
  EditButton,
  List,
  SaveButton,
  useEditableTable,
} from "@refinedev/antd";
import { useCreate, type BaseRecord } from "@refinedev/core";
import { Button, Form, Space, Table, theme } from "antd";
import type { TableProps } from "antd";
import { CloseOutlined, PlusOutlined } from "@ant-design/icons";

import { InlineEditableTableContext } from "./context";
import { InlineEditableColumn } from "./InlineEditableColumn";

const { useToken } = theme;

export const CREATE_ROW_KEY = "__create__";

// ── Props ────────────────────────────────────────────────────────────────────

interface InlineEditableTableProps<T extends BaseRecord = BaseRecord> {
  /** Tên resource Refine (dùng cho useCreate) */
  resource?: string;
  /** Các Table.Column do caller định nghĩa */
  children: React.ReactNode;
  /** Props tuỳ chỉnh cho useEditableTable */
  editableTableOptions?: Omit<
    Parameters<typeof useEditableTable<T>>[0],
    "syncWithLocation"
  >;
  /** Props tuỳ chỉnh cho antd Table */
  tableProps?: Partial<TableProps<T>>;
  extraAction?: (record: T) => React.ReactNode[];
  edit?: boolean;
}

// ── Component ────────────────────────────────────────────────────────────────

const InlineEditableTableInner = <T extends BaseRecord = BaseRecord>({
  resource,
  children,
  editableTableOptions,
  tableProps: extraTableProps,
  extraAction,
  edit = true,
}: InlineEditableTableProps<T>) => {
  const { token } = useToken();
  const [isCreating, setIsCreating] = useState(false);
  const [createForm] = Form.useForm();

  const { mutate: createMutate } = useCreate();

  const {
    tableProps,
    formProps,
    isEditing,
    setId: setEditId,
    saveButtonProps,
    cancelButtonProps,
    editButtonProps,
    id: editId,
  } = useEditableTable<T>({
    syncWithLocation: true,
    resource,
    ...editableTableOptions,
  });

  // Prepend row giả khi đang create
  const dataSource = isCreating
    ? ([{ id: CREATE_ROW_KEY }, ...(tableProps.dataSource ?? [])] as T[])
    : tableProps.dataSource;

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleCreate = async () => {
    try {
      const values = await createForm.validateFields();
      createMutate(
        { resource, values },
        {
          onSuccess: () => {
            createForm.resetFields();
            setIsCreating(false);
          },
        },
      );
    } catch {
      // antd tự hiển thị lỗi validation
    }
  };

  const handleCancelCreate = () => {
    createForm.resetFields();
    setIsCreating(false);
  };

  const handleStartEdit = (recordId: BaseRecord["id"]) => {
    if (isCreating) handleCancelCreate();
    editButtonProps(recordId).onClick();
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <InlineEditableTableContext.Provider
      value={{ createRowKey: CREATE_ROW_KEY, createForm, isEditing }}
    >
      <List
        headerButtons={() => (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            disabled={isCreating}
            onClick={() => {
              setIsCreating(true);
              setEditId(undefined);
            }}
          >
            Thêm mới
          </Button>
        )}
      >
        <Form {...formProps}>
          <Table
            {...tableProps}
            {...extraTableProps}
            dataSource={dataSource}
            rowKey="id"
            size="middle"
            rowHoverable={false}
            onRow={(record) => ({
              style:
                record.id === CREATE_ROW_KEY || record.id === editId
                  ? { background: token.colorPrimaryBg }
                  : undefined,
            })}
          >
            {/* Các cột do caller truyền vào */}
            {children}

            {/* Cột actions — luôn được thêm tự động */}
            <Table.Column
              title="Thao tác"
              dataIndex="actions"
              width={100}
              align="right"
              render={(_, record: T) => {
                if (record.id === CREATE_ROW_KEY) {
                  return (
                    <Space>
                      <SaveButton
                        size="small"
                        hideText
                        onClick={handleCreate}
                      />
                      <Button
                        size="small"
                        icon={<CloseOutlined />}
                        onClick={handleCancelCreate}
                      />
                    </Space>
                  );
                }

                if (isEditing(record.id)) {
                  return (
                    <Space>
                      <SaveButton {...saveButtonProps} hideText size="small" />
                      <Button
                        {...cancelButtonProps}
                        size="small"
                        icon={<CloseOutlined />}
                      />
                    </Space>
                  );
                }

                return (
                  <Space>
                    {extraAction?.(record)}
                    {edit && (
                      <EditButton
                        {...editButtonProps(record.id)}
                        hideText
                        size="small"
                        onClick={() => handleStartEdit(record.id)}
                      />
                    )}
                    <DeleteButton
                      hideText
                      size="small"
                      recordItemId={record.id}
                    />
                  </Space>
                );
              }}
            />
          </Table>
        </Form>
      </List>
    </InlineEditableTableContext.Provider>
  );
};

// ── Compound export ───────────────────────────────────────────────────────────

export const InlineEditableTable = Object.assign(InlineEditableTableInner, {
  Column: InlineEditableColumn,
});
