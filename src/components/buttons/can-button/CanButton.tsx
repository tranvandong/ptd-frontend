// CanButton.tsx
import { Button, Tooltip } from "antd";
import type { ButtonProps } from "antd";
import { useCanButton, type CanButtonProps } from "./useCanButton";
import { IBaseRecord } from "../../../types/definition.type";
import { HttpError } from "@refinedev/core";

type Props<
  TData extends IBaseRecord = IBaseRecord,
  TError extends HttpError = HttpError,
  TVariables = Record<string, unknown>,
> = CanButtonProps<TData, TError, TVariables> &
  Omit<ButtonProps, "loading" | "disabled" | "onClick">;

export const CanButton = <
  TData extends IBaseRecord = IBaseRecord,
  TError extends HttpError = HttpError,
  TVariables = Record<string, unknown>,
>({
  // CanButton props
  resource,
  id,
  action,
  accessControl,
  meta,
  url,
  method,
  values,
  dataProviderName,
  config,
  successNotification,
  errorNotification,
  label,
  onSuccess,
  onError,
  // antd Button props
  children,
  size = "small",
  ...buttonProps
}: Props<TData, TError, TVariables>) => {
  const {
    label: resolvedLabel,
    title,
    hidden,
    loading,
    disabled,
    onClick,
  } = useCanButton<TData, TError, TVariables>({
    resource,
    id,
    action,
    accessControl,
    meta,
    url,
    method,
    values,
    dataProviderName,
    config,
    successNotification,
    errorNotification,
    label,
    onSuccess,
    onError,
  });

  if (hidden) return null;

  return (
    <Tooltip title={title}>
      {/* span cần thiết: antd disabled button không trigger mouse events */}
      <span style={{ display: "inline-flex" }}>
        <Button
          {...buttonProps}
          size={size}
          loading={loading}
          disabled={disabled}
          onClick={onClick}
        >
          {children ?? resolvedLabel}
        </Button>
      </span>
    </Tooltip>
  );
};
