import React, { createContext, useContext, useMemo } from "react";
import { HolderOutlined } from "@ant-design/icons";
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "antd";

// ── Row context (chuyển listener từ Row xuống DragHandle) ─────────────────────

interface SortableRowContextProps {
  setActivatorNodeRef?: (element: HTMLElement | null) => void;
  listeners?: SyntheticListenerMap;
  isDragging?: boolean;
}

const SortableRowContext = createContext<SortableRowContextProps>({});

// ── DragHandle ────────────────────────────────────────────────────────────────

export const DragHandle: React.FC = () => {
  const { setActivatorNodeRef, listeners } = useContext(SortableRowContext);
  return (
    <Button
      type="text"
      size="small"
      icon={<HolderOutlined />}
      style={{ cursor: "move", color: "var(--ant-color-text-quaternary)" }}
      ref={setActivatorNodeRef}
      {...listeners}
    />
  );
};

// ── Sortable Row ──────────────────────────────────────────────────────────────

interface SortableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  "data-row-key": string;
}

export const SortableRow: React.FC<SortableRowProps> = (props) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props["data-row-key"] });

  const style: React.CSSProperties = {
    ...props.style,
    transform: CSS.Translate.toString(transform),
    transition,
    ...(isDragging
      ? { position: "relative", zIndex: 9999, opacity: 0.85 }
      : {}),
  };

  const contextValue = useMemo<SortableRowContextProps>(
    () => ({ setActivatorNodeRef, listeners, isDragging }),
    [setActivatorNodeRef, listeners, isDragging],
  );

  return (
    <SortableRowContext.Provider value={contextValue}>
      <tr {...props} ref={setNodeRef} style={style} {...attributes} />
    </SortableRowContext.Provider>
  );
};
