import React, { useState } from "react";
import {
  DeleteButton,
  EditButton,
  List,
  SaveButton,
  useEditableTable,
} from "@refinedev/antd";
import { useCreate, useUpdate, type BaseRecord } from "@refinedev/core";
import { Button, Form, Space, Table, theme } from "antd";
import type { TableProps } from "antd";
import { CloseOutlined, PlusOutlined } from "@ant-design/icons";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { InlineEditableTableContext } from "./context";
import { InlineEditableColumn } from "./InlineEditableColumn";
import { DragHandle, SortableRow } from "./SortableRow";

const { useToken } = theme;

export const CREATE_ROW_KEY = "__create__";

// ── Types ─────────────────────────────────────────────────────────────────────

/**
 * Cấu hình tính năng kéo thả reorder.
 * Strategy: swap orderField của 2 record bị ảnh hưởng → PATCH cả 2.
 */
export interface SortableConfig {
  /**
   * Tên field integer lưu thứ tự trên mỗi record.
   * @example "order" | "position" | "displayOrder"
   */
  orderField: string;
}

interface InlineEditableTableProps<T extends BaseRecord = BaseRecord> {
  /** Tên resource Refine — dùng cho useCreate / useUpdate */
  resource: string;
  /** Các Table.Column do caller định nghĩa */
  children: React.ReactNode;
  /**
   * Bật tính năng kéo thả reorder.
   * Khi có, component tự inject cột DragHandle ở đầu table.
   */
  sortable?: SortableConfig;
  /**
   * Props tuỳ chỉnh cho useEditableTable.
   * Generic T để tránh conflict BaseRecord vs T khi spread.
   */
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
  sortable,
  editableTableOptions,
  tableProps: extraTableProps,
  extraAction,
  edit = true,
}: InlineEditableTableProps<T>) => {
  const { token } = useToken();
  const [isCreating, setIsCreating] = useState(false);
  const [createForm] = Form.useForm();

  const { mutate: createMutate } = useCreate();
  const { mutate: updateMutate } = useUpdate();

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
    ...editableTableOptions,
  });

  const dataSource = isCreating
    ? ([{ id: CREATE_ROW_KEY }, ...(tableProps.dataSource ?? [])] as T[])
    : tableProps.dataSource || [];

  // ── DnD ───────────────────────────────────────────────────────────────────

  // PointerSensor + activationConstraint: distance=5 để tránh conflict với
  // click trên EditButton / DeleteButton bên trong row.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  /**
   * Swap orderField giữa 2 record bị ảnh hưởng.
   * Gọi PATCH riêng cho từng record (mutationMode optimistic).
   * Server chỉ nhận 2 request thay vì toàn bộ danh sách.
   */
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!sortable || !over || active.id === over.id) return;
    if (active.id === CREATE_ROW_KEY || over.id === CREATE_ROW_KEY) return;

    const activeRecord = dataSource.find(
      (r) => String(r.id) === String(active.id),
    );
    const overRecord = dataSource.find((r) => String(r.id) === String(over.id));

    if (!activeRecord || !overRecord) return;

    const { orderField } = sortable;
    const activeOrder = activeRecord[orderField] as number;
    const overOrder = overRecord[orderField] as number;

    // Swap: active ← overOrder, over ← activeOrder
    updateMutate({
      resource,
      id: activeRecord.id!,
      values: { [orderField]: overOrder },
      mutationMode: "optimistic",
      successNotification: false,
    });

    updateMutate({
      resource,
      id: overRecord.id!,
      values: { [orderField]: activeOrder },
      mutationMode: "optimistic",
      successNotification: false,
    });
  };

  // Ids cho SortableContext — dùng string để đồng nhất với data-row-key
  const sortableIds = dataSource.map((r) => String(r.id));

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
      // antd tự hiển thị lỗi validation trên field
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

  // ── Table node ────────────────────────────────────────────────────────────

  const tableNode = (
    <Table
      {...tableProps}
      {...extraTableProps}
      dataSource={dataSource}
      rowKey="id"
      size="small"
      rowHoverable={!isCreating && !editId}
      components={
        sortable ? { body: { row: SortableRow } } : extraTableProps?.components
      }
      onRow={(record) => ({
        style:
          record.id === CREATE_ROW_KEY || record.id === editId
            ? { background: `${token.colorPrimaryBg}` }
            : undefined,
      })}
    >
      {/* Cột drag handle — chỉ inject khi bật sortable */}
      {sortable && (
        <Table.Column
          key="drag-handle"
          dataIndex="drag-handle"
          width={40}
          align="center"
          render={(_, record: BaseRecord) =>
            record.id !== CREATE_ROW_KEY ? <DragHandle /> : null
          }
        />
      )}

      {/* Các cột do caller truyền vào */}
      {children}

      {/* Cột actions — luôn tự động thêm ở cuối */}
      <Table.Column
        title="Thao tác"
        dataIndex="actions"
        width={100}
        render={(_, record: T) => {
          if (record.id === CREATE_ROW_KEY) {
            return (
              <Space>
                <SaveButton size="small" hideText onClick={handleCreate} />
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
                mutationMode="undoable"
              />
            </Space>
          );
        }}
      />
    </Table>
  );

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
          {sortable ? (
            <DndContext
              sensors={sensors}
              modifiers={[restrictToVerticalAxis]}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sortableIds}
                strategy={verticalListSortingStrategy}
              >
                {tableNode}
              </SortableContext>
            </DndContext>
          ) : (
            tableNode
          )}
        </Form>
      </List>
    </InlineEditableTableContext.Provider>
  );
};

// ── Compound export ───────────────────────────────────────────────────────────

export const InlineEditableSortTable = Object.assign(InlineEditableTableInner, {
  Column: InlineEditableColumn,
});
