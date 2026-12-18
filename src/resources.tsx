
import {
  ApartmentOutlined,
  CommentOutlined,
  ControlOutlined,
  DashboardOutlined,
  GlobalOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { IResourceProps } from "./types/definition.type";

export const resources: IResourceProps[] = [
  {
    name: "dashboard",
    list: "/dashboard",
    meta: {
      label: "Dashboard",
      icon: <DashboardOutlined />,
    },
  },
  {
    name: "users",
    list: "/users",
    create: "/users/create",
    edit: "/users/edit/:id",
    show: "/users/show/:id",
    meta: {
      label: "Tài khoản",
      icon: <UserOutlined />,
      parent: "config",
    },
  },
  {
    name: "config",
    meta: {
      label: "Cài đặt",
      icon: <SettingOutlined />,
    },
  },
  {
    name: "roles",
    list: "/roles",
    create: "/roles/create",
    edit: "/roles/edit/:id",
    show: "/roles/show/:id",
    meta: {
      label: "Vai trò",
      icon: <ControlOutlined />,
      parent: "config",
    },
  },
  {
    name: "organizations",
    list: "/organizations",
    create: "/organizations/create",
    edit: "/organizations/edit/:id",
    show: "/organizations/show/:id",
    meta: {
      label: "Đơn vị",
      icon: <ApartmentOutlined />,
      parent: "config",
    },
  },
  {
    name: "website-config",
    list: "/website-config",
    meta: {
      label: "Cấu hình website",
      icon: <GlobalOutlined />,
      parent: "config",
    },
  },
  {
    name: "chat",
    list: "/chat",
    meta: {
      label: "Tin nhắn",
      icon: <CommentOutlined />,
    },
  },
];
