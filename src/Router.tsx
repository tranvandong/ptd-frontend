import { Routes, Route, Outlet } from "react-router";
import { ThemedLayout, ThemedTitle, ThemedSider } from "@refinedev/antd";
import { Authenticated, CanAccess, ErrorComponent } from "@refinedev/core";
import { CatchAllNavigate, NavigateToResource } from "@refinedev/react-router";
import { Header } from "./components";
import { Login } from "./pages/login";
import { Register } from "./pages/register";
import { RolesList, RolesCreate, RolesEdit, RolesShow } from "./pages/roles";
import { UsersList, UsersCreate, UsersEdit, UsersShow } from "./pages/users";
import {
  OrganizationsList,
  OrganizationsCreate,
  OrganizationsEdit,
  OrganizationsShow,
} from "./pages/organizations";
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
          <Route
            index
            element={
              <CanAccess
                resource="users"
                action="list"
                fallback={<CatchAllNavigate to="/" />}
              >
                <UsersList />
              </CanAccess>
            }
          />
          <Route
            path="create"
            element={
              <CanAccess
                resource="users"
                action="create"
                fallback={<CatchAllNavigate to="/users" />}
              >
                <UsersCreate />
              </CanAccess>
            }
          />
          <Route
            path="edit/:id"
            element={
              <CanAccess
                resource="users"
                action="edit"
                fallback={<CatchAllNavigate to="/users" />}
              >
                <UsersEdit />
              </CanAccess>
            }
          />
          <Route
            path="show/:id"
            element={
              <CanAccess
                resource="users"
                action="show"
                fallback={<CatchAllNavigate to="/users" />}
              >
                <UsersShow />
              </CanAccess>
            }
          />
        </Route>
        <Route path="/roles">
          <Route
            index
            element={
              <CanAccess
                resource="roles"
                action="list"
                fallback={<CatchAllNavigate to="/" />}
              >
                <RolesList />
              </CanAccess>
            }
          />
          <Route
            path="create"
            element={
              <CanAccess
                resource="roles"
                action="create"
                fallback={<CatchAllNavigate to="/roles" />}
              >
                <RolesCreate />
              </CanAccess>
            }
          />
          <Route
            path="edit/:id"
            element={
              <CanAccess
                resource="roles"
                action="edit"
                fallback={<CatchAllNavigate to="/roles" />}
              >
                <RolesEdit />
              </CanAccess>
            }
          />
          <Route
            path="show/:id"
            element={
              <CanAccess
                resource="roles"
                action="show"
                fallback={<CatchAllNavigate to="/roles" />}
              >
                <RolesShow />
              </CanAccess>
            }
          />
        </Route>
        <Route path="/organizations">
          <Route
            index
            element={
              <CanAccess
                resource="organizations"
                action="list"
                fallback={<CatchAllNavigate to="/" />}
              >
                <OrganizationsList />
              </CanAccess>
            }
          />
          <Route
            path="create"
            element={
              <CanAccess
                resource="organizations"
                action="create"
                fallback={<CatchAllNavigate to="/organizations" />}
              >
                <OrganizationsCreate />
              </CanAccess>
            }
          />
          <Route
            path="edit/:id"
            element={
              <CanAccess
                resource="organizations"
                action="edit"
                fallback={<CatchAllNavigate to="/organizations" />}
              >
                <OrganizationsEdit />
              </CanAccess>
            }
          />
          <Route
            path="show/:id"
            element={
              <CanAccess
                resource="organizations"
                action="show"
                fallback={<CatchAllNavigate to="/organizations" />}
              >
                <OrganizationsShow />
              </CanAccess>
            }
          />
        </Route>
        <Route path="/chat">
          <Route
            index
            element={
              <CanAccess
                resource="chat"
                action="list"
                fallback={<CatchAllNavigate to="/" />}
              >
                <ChatPage />
              </CanAccess>
            }
          />
        </Route>
        <Route path="/website-config">
          <Route
            index
            element={
              <CanAccess
                resource="website-config"
                action="list"
                fallback={<CatchAllNavigate to="/" />}
              >
                <WebsiteConfigPage />
              </CanAccess>
            }
          />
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
