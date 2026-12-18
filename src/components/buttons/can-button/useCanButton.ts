// useCanButton.ts
import {
  useCustomMutation,
  useApiUrl,
  BaseKey,
  SuccessErrorNotification,
  useResourceParams,
  useCan,
  AccessControlContext,
  HttpError,
  CanReturnType,
} from "@refinedev/core";
import React, { useMemo } from "react";
import { IBaseRecord } from "../../../types/definition.type";

export type CanButtonProps<
  TData extends IBaseRecord = IBaseRecord,
  TError extends HttpError = HttpError,
  TVariables = Record<string, unknown>,
> = {
  // access control
  resource?: string;
  id?: BaseKey;
  action?: string;
  accessControl?: {
    enabled?: boolean;
    hideIfUnauthorized?: boolean;
  };
  meta?: Record<string, unknown>;

  // mutation
  url: string;
  method: "post" | "put" | "patch" | "delete";
  values?: TVariables;
  dataProviderName?: string;
  config?: { headers?: Record<string, string> };
  successNotification?: SuccessErrorNotification["successNotification"];
  errorNotification?: SuccessErrorNotification["errorNotification"];

  // button
  label?: string;
  onSuccess?: (data: TData) => void;
  onError?: (error: TError) => void;
};

export type CanButtonValues = {
  label: string;
  title: string;
  hidden: boolean;
  loading: boolean;
  disabled: boolean;
  canAccess: CanReturnType | undefined;
  onClick: () => void;
};

export function useCanButton<
  TData extends IBaseRecord = IBaseRecord,
  TError extends HttpError = HttpError,
  TVariables = Record<string, unknown>,
>(props: CanButtonProps<TData, TError, TVariables>): CanButtonValues {
  const { mutate, mutation } = useCustomMutation<TData, TError>();

  const accessControlContext = React.useContext(AccessControlContext);

  const accessControlEnabled =
    props.accessControl?.enabled ??
    accessControlContext.options.buttons.enableAccessControl;

  const hideIfUnauthorized =
    props.accessControl?.hideIfUnauthorized ??
    accessControlContext.options.buttons.hideIfUnauthorized;

  const { resource } = useResourceParams({
    resource: props.resource,
    id: props.id,
  });

  const { data: canAccess } = useCan({
    resource: resource.name,
    action: props.action || "list",
  });

  const title = useMemo(() => {
    if (canAccess?.can) return "";
    if (canAccess?.reason) return canAccess.reason;

    // return translate(
    //   "buttons.notAccessTitle",
    //   "You don't have permission to access",
    // );
    return "You don't have permission to access";
  }, [canAccess?.can, canAccess?.reason]);

  const hidden = accessControlEnabled && hideIfUnauthorized && !canAccess?.can;

  const disabled = canAccess?.can === false;

  //   const label =
  //     props.label ?? translate(`buttons.${props.action}`, props.action);
  const label = props.label;

  const onClick = () => {
    mutate(
      {
        url: props.url,
        method: props.method,
        values: props.values ?? {},
        config: props.config,
        successNotification: props.successNotification,
        errorNotification: props.errorNotification,
        meta: props.meta,
        dataProviderName: props.dataProviderName,
      },
      {
        onSuccess: (data) => props.onSuccess?.(data.data),
        onError: props.onError,
      },
    );
  };

  return {
    label,
    title,
    hidden,
    disabled,
    canAccess,
    loading: mutation.isPending,
    onClick,
  };
}
