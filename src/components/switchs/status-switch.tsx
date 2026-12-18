import { useApiUrl, useCustomMutation } from "@refinedev/core";
import { Switch } from "antd";
import { useState } from "react";
import { User } from "../../pages/users/types";
import { useCan } from "@refinedev/core";
import { getUserStatusLabel } from "../../pages/users/helpers";

type StatusSwitchProps = {
    record: User
}

export const StatusSwitch: React.FC<StatusSwitchProps> = ({ record }) => {
    const { mutate } = useCustomMutation();
    const apiUrl = useApiUrl();
    const [isLocked, setIsLocked] = useState(record.isActive);
    const { data: canData } = useCan({
        resource: "users",
        action: "edit",
    });

    // Backend PATCH :id/status yêu cầu quyền EditUsers
    const enableAccess = canData?.can ?? false;

    const handleClick = (checked: boolean) => {
        mutate({
            url: `${apiUrl}/users/${record.id}/status`,
            method: "patch",
            values: { isActive: checked },
            successNotification() {
                setIsLocked(!isLocked);
                return {
                    message: `Tài khoản ${record.username} đã được ${isLocked ? "khóa" : "mở khóa"}`,
                    description: isLocked ? "Khóa tài khoản thành công" : "Mở khóa tài khoản thành công",
                    type: "success",
                };
            },
            errorNotification(error) {
                return {
                    message: "Không thể thay đổi trạng thái tài khoản",
                    description: error?.message,
                    type: "error",
                };
            },
        })
    }

    return <Switch
        checkedChildren={getUserStatusLabel(true)}
        unCheckedChildren={getUserStatusLabel(false)}
        defaultChecked={isLocked}
        onChange={handleClick}
        disabled={!enableAccess}
    />
};