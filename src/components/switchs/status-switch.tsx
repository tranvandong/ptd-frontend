import { LockOutlined, SearchOutlined, UnlockOutlined } from "@ant-design/icons";
import { useApiUrl, useCustomMutation, usePermissions } from "@refinedev/core";
import { Button, Switch, Tooltip } from "antd";
import { useState } from "react";
import { User } from "../../pages/users/types";
import { Permission } from "../../types/permission.type";
import { getUserStatusLabel } from "../../pages/users/helpers";

type StatusSwitchProps = {
    record: User
}

export const StatusSwitch: React.FC<StatusSwitchProps> = ({ record }) => {
    const { mutate } = useCustomMutation();
    const apiUrl = useApiUrl();
    const [isLocked, setIsLocked] = useState(record.isActive);
    const { data: permissions } = usePermissions({});

    const enableAccess = permissions?.includes(Permission.SuperAdmin);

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