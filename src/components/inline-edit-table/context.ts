import { createContext, useContext } from "react";
import type { FormInstance } from "antd";

export interface InlineEditableTableContextValue {
  /** Key của record đang ở trạng thái create */
  createRowKey: string;
  /** Form dùng cho row create */
  createForm: FormInstance;
  /** Kiểm tra record có đang được edit không */
  isEditing: (id: string | number | undefined) => boolean;
}

export const InlineEditableTableContext =
  createContext<InlineEditableTableContextValue | null>(null);

export const useInlineEditableTable = () => {
  const ctx = useContext(InlineEditableTableContext);
  if (!ctx) {
    throw new Error(
      "useInlineEditableTable must be used inside <InlineEditableTable>",
    );
  }
  return ctx;
};
