import React from "react";
import type { NotificationProvider } from "@refinedev/core";
import { toast } from "react-toastify";
import { Button, Flex, Space, Typography } from "antd";

type UndoableNotification = {
  message: string;
  cancelMutation?: () => void;
  closeToast?: () => void;
};

export const UndoableNotification: React.FC<UndoableNotification> = ({
  closeToast,
  cancelMutation,
  message,
}) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
      }}
    >
      <div>{message}</div>
      <div>
        <Button
          color="primary"
          variant="outlined"
          style={{ marginLeft: 40 }}
          onClick={() => {
            cancelMutation?.();
            closeToast?.();
          }}
        >
          Undo
        </Button>
      </div>
    </div>
  );
};

const MessageNotification: React.FC<{
  message: string;
  description: string;
}> = ({ message, description }) => {
  return (
    <Space direction="vertical" size={0} style={{marginLeft: 8}}>
      <Typography.Text style={{ fontSize: 16 }}>{message}</Typography.Text>
      <Typography.Text style={{ fontSize: 14 }}>{description}</Typography.Text>
    </Space>
  );
};

export const notificationProvider: NotificationProvider = {
  open: ({
    key,
    message,
    type,
    undoableTimeout,
    cancelMutation,
    description,
  }) => {
    if (type === "progress") {
      if (toast.isActive(key as string | number)) {
        toast.update(key as string | number, {
          progress: undoableTimeout && (undoableTimeout / 10) * 2,
          render: (
            <UndoableNotification
              message={message}
              cancelMutation={cancelMutation}
            />
          ),
          type: "default",
        });
      } else {
        toast(
          <UndoableNotification
            message={message}
            cancelMutation={cancelMutation}
          />,
          {
            toastId: key,
            updateId: key,
            closeOnClick: false,
            closeButton: false,
            autoClose: false,
            progress: undoableTimeout && (undoableTimeout / 10) * 2,
          },
        );
      }
    } else {
      if (toast.isActive(key as string | number)) {
        toast.update(key as string | number, {
          render: (
            <MessageNotification message={message} description={description} />
          ),
          closeButton: true,
          autoClose: 3000,
          type,
          progress: undefined,
        });
      } else {
        toast(
          <MessageNotification message={message} description={description} />,
          {
            toastId: key,
            type,
            closeButton: true,
            autoClose: 3000,
          },
        );
      }
    }
  },
  close: (key) => toast.dismiss(key),
};
