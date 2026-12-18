import React from "react";
import { Form } from "antd";
import type { FormItemProps } from "antd";
import type { BaseRecord } from "@refinedev/core";
import { useInlineEditableTable } from "./context";

interface InlineEditableColumnProps {
  /** Giá trị hiển thị ở trạng thái view */
  value: unknown;
  /** Record hiện tại của row */
  record: BaseRecord;
  /** Form.Item name — phải khớp với dataIndex của Table.Column */
  name: string;
  /** Input/Select/... dùng khi create (autoFocus mặc định) */
  createInput?: React.ReactElement;
  /** Input/Select/... dùng khi edit */
  editInput?: React.ReactElement;
  /** Nội dung hiển thị khi view — mặc định render value dưới dạng string */
  viewRender?: (value: unknown, record: BaseRecord) => React.ReactNode;
  /** Props truyền thêm vào Form.Item */
  formItemProps?: Omit<FormItemProps, "name" | "style">;
}

/**
 * Drop-in replacement cho phần render bên trong Table.Column.
 * Tự động phân nhánh create / edit / view dựa trên context.
 */
export const InlineEditableColumn: React.FC<InlineEditableColumnProps> = ({
  value,
  record,
  name,
  createInput,
  editInput,
  viewRender,
  formItemProps,
}) => {
  const { createRowKey, createForm, isEditing } = useInlineEditableTable();

  const formItemStyle = { margin: 0 };

  // ── Create row ──
  if (record.id === createRowKey && createInput) {
    return (
      <Form form={createForm} component={false}>
        <Form.Item
          name={name}
          style={formItemStyle}
          {...formItemProps}
        >
          {React.cloneElement<any>(createInput, { autoFocus: true })}
        </Form.Item>
      </Form>
    );
  }

  // ── Edit row ──
  if (isEditing(record.id) && editInput) {
    return (
      <Form.Item name={name} style={formItemStyle} {...formItemProps}>
        {editInput}
      </Form.Item>
    );
  }

  // ── View row ──
  return <>{viewRender ? viewRender(value, record) : String(value ?? "")}</>;
};
