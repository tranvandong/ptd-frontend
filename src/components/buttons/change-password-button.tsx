import { useCan } from "@refinedev/core";
import { Button, Tooltip } from "antd";
import { ButtonProps } from "antd/lib";

import { LockOutlined } from "@ant-design/icons";

export const ChangePasswordButton: React.FC<ButtonProps> = (props) => {
    const { data: canData } = useCan({
        resource: "users",
        action: "edit",
    });

    // Backend POST :id/reset-password yêu cầu quyền EditUsers
    const enableAccess = canData?.can ?? false;

    return enableAccess ? <Tooltip title={"Đổi mật khẩu"}>
        <Button
            {...props}
            size="small"
            icon={<LockOutlined />}
        />
    </Tooltip> : null;
};