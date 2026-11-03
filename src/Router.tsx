import { Routes, Route, Outlet } from "react-router";
import { ThemedLayout, ThemedTitle, ThemedSider } from "@refinedev/antd";
import { Authenticated, ErrorComponent } from "@refinedev/core";
import { CatchAllNavigate, NavigateToResource } from "@refinedev/react-router";
import { Header } from "./components";
import { Login } from "./pages/login";
import { Register } from "./pages/register";
import { RolesList, RolesCreate, RolesEdit, RolesShow } from "./pages/roles";
import { UsersList, UsersCreate, UsersEdit, UsersShow } from "./pages/users";
import ChatPage from "./pages/chat";
import { WebsiteConfigPage } from "./pages/website-config";
import { useAppSettings } from "./providers/AppSetting";
import { ForgotPassword } from "./pages/forgotPassword";

export const Router = () => {
  const { settings } = useAppSettings();
  return (
    <Routes>
      <Route
        element={
          <Authenticated
            key="authenticated-inner"
            fallback={<CatchAllNavigate to="/login" />}
          >
            <ThemedLayout
              Header={Header}
              Sider={(props) => <ThemedSider {...props} fixed />}
              Title={({ collapsed }) => (
                <ThemedTitle
                  // collapsed is a boolean value that indicates whether the <Sidebar> is collapsed or not
                  collapsed={collapsed}
                  text={settings.siteName}
                />
              )}
            >
              <Outlet />
            </ThemedLayout>
          </Authenticated>
        }
      >
        <Route index element={<NavigateToResource resource="leads" />} />

        <Route path="/users">
          <Route index element={<UsersList />} />
          <Route path="create" element={<UsersCreate />} />
          <Route path="edit/:id" element={<UsersEdit />} />
          <Route path="show/:id" element={<UsersShow />} />
        </Route>
        <Route path="/roles">
          <Route index element={<RolesList />} />
          <Route path="create" element={<RolesCreate />} />
          <Route path="edit/:id" element={<RolesEdit />} />
          <Route path="show/:id" element={<RolesShow />} />
        </Route>
        <Route path="/chat">
          <Route index element={<ChatPage />} />
        </Route>
        <Route path="/website-config">
          <Route index element={<WebsiteConfigPage />} />
        </Route>
        <Route path="*" element={<ErrorComponent />} />
      </Route>
      <Route
        element={
          <Authenticated key="authenticated-outer" fallback={<Outlet />}>
            <NavigateToResource />
          </Authenticated>
        }
      >
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>
    </Routes>
  );
};
