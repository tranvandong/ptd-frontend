import type { RefineThemedLayoutHeaderProps } from "@refinedev/antd";
import { useGetIdentity, useLogout } from "@refinedev/core";
import {
  Avatar,
  Layout as AntdLayout,
  Space,
  Switch,
  theme,
  Typography,
  MenuProps,
  Dropdown,
} from "antd";
import React, { useContext, useState } from "react";
import { ColorModeContext } from "../../contexts/color-mode";
import "./style.css";
import { LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { NotificationBell } from "../notification";
import { ProfileDrawer } from "./ProfileDrawer";

const { Text, Title } = Typography;
const { useToken } = theme;

export type IUser = {
  avatar: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  username: string;
};

export const Header: React.FC<RefineThemedLayoutHeaderProps> = ({
  sticky = true,
}) => {
  const { token } = useToken();
  const { data: user } = useGetIdentity<IUser>();
  const { mutate: logout } = useLogout();
  const { mode, setMode } = useContext(ColorModeContext);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const headerStyles: React.CSSProperties = {
    backgroundColor: token.colorBgElevated,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0px 24px",
    height: "64px",
  };

  if (sticky) {
    headerStyles.position = "sticky";
    headerStyles.top = 0;
    headerStyles.zIndex = 1;
  }

  const TitleStyles = {
    marginBottom: 0,
    color: token.colorPrimaryText,
    textTransform: "uppercase",
  };

  const items: MenuProps["items"] = [
    {
      key: "1",
      label: (
        <Typography.Text onClick={() => setDrawerOpen(true)}>
          Thông tin tài khoản
        </Typography.Text>
      ),
      icon: <UserOutlined style={{ color: token.colorPrimary }} />,
    },
    {
      key: "3",
      label: (
        <a
          onClick={(evt) => {
            evt.preventDefault();
            logout();
          }}
        >
          Đăng xuất
        </a>
      ),
      icon: (
        <LogoutOutlined
          color={token.colorIcon}
          style={{ color: token.colorPrimary }}
        />
      ),
    },
  ];

  return (
    <AntdLayout.Header style={headerStyles}>
      <Title level={4} style={TitleStyles}>
        {" "}
      </Title>
      <Space>
        <NotificationBell />
        <Switch
          checkedChildren="🌛"
          unCheckedChildren="🔆"
          onChange={() => setMode(mode === "light" ? "dark" : "light")}
          defaultChecked={mode === "dark"}
        />
        <Dropdown menu={{ items }}>
          <Space style={{ marginLeft: "8px" }} align="center" size="middle">
            <Space
              direction="vertical"
              align="start"
              size={[0, 0]}
              styles={{ item: { lineHeight: "initial" } }}
              style={{ marginTop: -6 }}
            >
              {user?.fullName && <Text strong>{user.fullName}</Text>}
              {/* {<Text type="secondary" itemType="">{user?.username}</Text>} */}
            </Space>

            {<Avatar src={"https://i.pravatar.cc/300"} alt={user?.fullName} />}
          </Space>
        </Dropdown>
      </Space>
      <ProfileDrawer open={drawerOpen} setOpen={setDrawerOpen} />
    </AntdLayout.Header>
  );
};

// interface DescriptionItemProps {
//   title: string;
//   value: string;
//   onSave: (value: string) => void;
// }

// const DescriptionItem = ({ title, value, onSave }: DescriptionItemProps) => {
//   const [editableStr, setEditableStr] = useState(value);
//   const latestValueRef = useRef(value);
//   useEffect(() => {
//     setEditableStr(value);
//     latestValueRef.current = value;
//   }, [value]);

//   const onChange = (value: string) => {
//     setEditableStr(value);
//     latestValueRef.current = value;
//   };

//   return (
//     <div className="site-description-item-profile-wrapper">
//       <p className="site-description-item-profile-p-label">{title}:</p>
//       <Paragraph
//         className="ant-typography"
//         editable={{ onChange, onEnd: () => onSave(latestValueRef.current) }}
//       >
//         {editableStr}
//       </Paragraph>
//     </div>
//   );
// };

// interface ProfileDrawerProps {
//   open: boolean;
//   setOpen: (open: boolean) => void;
//   user?: IUser;
//   refetchUserProfile: () => void;
// }

// function ProfileDrawer({ open, setOpen }: ProfileDrawerProps) {
//   const { data: user, refetch: refetchUserProfile } = useGetIdentity<IUser>();
//   const { mutate } = useCustomMutation();
//   const apiUrl = useApiUrl();
//   const updateField = (field: string) => (value: string) => {
//     mutate({
//       url: `${apiUrl}/users/update-profile`,
//       method: "patch",
//       values: {
//         [field]: value,
//       },
//       successNotification: () => {
//         refetchUserProfile();
//         return {
//           message: "Cập nhật thông tin thành công",
//           description: `Cập nhật thành công`,
//           type: "success",
//         };
//       },
//     });
//   };
//   const onClose = () => {
//     setOpen(false);
//   };
//   return (
//     <Drawer
//       title="Thông tin người dùng"
//       placement={"right"}
//       width={400}
//       onClose={onClose}
//       open={open}
//     >
//       <Flex vertical align="center">
//         <Avatar
//           size={120}
//           icon={<AntDesignOutlined />}
//           style={{ marginBottom: 16 }}
//         />
//       </Flex>
//       <Divider orientation="left" orientationMargin="0">
//         Thông tin cá nhân
//       </Divider>
//       <Row>
//         <Col span={24}>
//           <DescriptionItem
//             title="Tên hiển thị"
//             value={user?.displayName || ""}
//             onSave={updateField("displayName")}
//           />
//         </Col>
//         <Col span={12}>
//           <DescriptionItem
//             title="Họ"
//             value={user?.firstName || ""}
//             onSave={updateField("firstName")}
//           />
//         </Col>
//         <Col span={12}>
//           <DescriptionItem
//             title="Tên"
//             value={user?.lastName || ""}
//             onSave={updateField("lastName")}
//           />
//         </Col>
//       </Row>
//       <Divider orientation="left" orientationMargin="0">
//         Thông tin đơn vị
//       </Divider>
//       <Text>{user?.donVi?.name}</Text>
//     </Drawer>
//   );
// }
