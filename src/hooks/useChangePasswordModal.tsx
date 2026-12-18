import { useForm, useModal } from "@refinedev/antd";
import {
  useApiUrl,
  useCustomMutation,
  useWarnAboutChange,
} from "@refinedev/core";
import { FormInstance, FormProps, ModalProps } from "antd/lib";
import { useCallback } from "react";

import { IBaseKey } from "../types/definition.type";

type useModalFormFromSFReturnType = {
  open: boolean;
  form: FormInstance;
  show: (id?: IBaseKey) => void;
  close: () => void;
  modalProps: ModalProps;
  formProps: FormProps;
  formLoading: boolean;
  defaultFormValuesLoading: boolean;
  formValues: Record<string, any>;
  initialValues: Record<string, any>;
  formResult: undefined;
  submit: (values?: any) => Promise<any>;
};

export function useResetPasswordModal(): useModalFormFromSFReturnType {
  const apiUrl = useApiUrl();
  const { mutate } = useCustomMutation();
  const { warnWhen, setWarnWhen } = useWarnAboutChange();

  const useFormProps = useForm();
  const { form, formProps, id, setId, formLoading } = useFormProps;

  const useModalProps = useModal();
  const { modalProps, show, close } = useModalProps;

  const onFinish = useCallback(
    async ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    }) => {
      mutate({
        url: `${apiUrl}/users/${id}/reset-password`,
        method: "post",
        values: { currentPassword, newPassword },
        successNotification() {
          close();
          form.resetFields();
          return {
            message: "Đã thay đổi mật khẩu thành công",
            description: `Mật khẩu đã được thay đổi thành công`,
            type: "success",
          };
        },
      });
    },
    [mutate, close, id, form.resetFields, apiUrl],
  );

  const sunflowerUseModal: useModalFormFromSFReturnType = {
    modalProps,
    form,
    formLoading,
    formProps,
    formResult: undefined,
    formValues: form.getFieldsValue,
    defaultFormValuesLoading: false,
    initialValues: {},
    submit: onFinish as any,
    close,
    open: modalProps.open || false,
    show,
  };
  const handleShow = useCallback(
    (showId?: IBaseKey) => {
      setId?.(showId);
      sunflowerUseModal.show();
    },
    [sunflowerUseModal.show, setId],
  );

  const handleClose = useCallback(() => {
    setId?.(undefined);
    close();
    if (warnWhen) {
      const warnWhenConfirm = window.confirm(
        "Bạn có chắc chắn muốn đóng? Mọi thay đổi chưa được lưu sẽ bị mất.",
      );
      if (warnWhenConfirm) {
        setWarnWhen(false);
      } else {
        return;
      }
    }
  }, [setId, warnWhen, close, setWarnWhen]);

  const saveButtonPropsSF = {
    disabled: formLoading,
    loading: formLoading,
    onClick: () => {
      form.submit();
    },
  };
  return {
    ...sunflowerUseModal,
    show: handleShow,
    close: handleClose,
    modalProps: {
      ...modalProps,
      okButtonProps: saveButtonPropsSF,
      title: "Thay đổi mật khẩu",
      onCancel: handleClose,
    },
    formProps: {
      ...formProps,
      onFinish,
      onValuesChange: () => setWarnWhen(true),
    },
  };
}
