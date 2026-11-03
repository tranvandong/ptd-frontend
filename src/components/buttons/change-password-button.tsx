import { usePermissions } from "@refinedev/core";
import { Button, Tooltip } from "antd";
import { ButtonProps } from "antd/lib";

import { Permission } from "../../types/permission.type";
import { LockOutlined } from "@ant-design/icons";

export const ChangePasswordButton: React.FC<ButtonProps> = (props) => {
    const { data: permissions } = usePermissions({});
    const enableAccess = permissions?.includes(Permission.SuperAdmin);

    return enableAccess ? <Tooltip title={"Đổi mật khẩu"}>
        <Button
            {...props}
            size="small"
            icon={<LockOutlined />}
        />
    </Tooltip> : null;
};