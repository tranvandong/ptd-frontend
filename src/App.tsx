import { Refine } from "@refinedev/core";
import { DevtoolsPanel, DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";

import { App as AntdApp } from "antd";
import { BrowserRouter } from "react-router";
import routerProvider, {
  UnsavedChangesNotifier,
  DocumentTitleHandler,
} from "@refinedev/react-router";
import { AppIcon } from "./components/app-icon";
import { ColorModeContextProvider } from "./contexts/color-mode";
import { authProvider } from "./providers/auth";
import { dataProvider } from "./providers/data";
import { notificationProvider } from "./providers/notification";
import { AppToast } from "./providers/AppToast";
import { accessControlProvider } from "./providers/accessControl";
import { resources } from "./resources";
import { Router } from "./Router";
import { AppSettingsProvider } from "./providers/AppSetting";

function App() {
  return (
    <BrowserRouter>
      <RefineKbarProvider>
        <ColorModeContextProvider>
          <AntdApp>
            {/* <ConfigProvider
              theme={{
                ...RefineThemes.Purple,
                components: {
                  Form: {
                    itemMarginBottom: 8,
                  },
                },
              }}
              locale={viVN}
            > */}
            <DevtoolsProvider>
              <Refine
                dataProvider={dataProvider}
                notificationProvider={notificationProvider}
                authProvider={authProvider}
                routerProvider={routerProvider}
                accessControlProvider={accessControlProvider}
                resources={resources}
                options={{
                  syncWithLocation: true,
                  warnWhenUnsavedChanges: true,
                  projectId: "Vjj4Xf-xeKZbB-EBQZ77",
                  title: { text: "AI-CRM", icon: <AppIcon /> },
                  liveMode: "auto",
                }}
              >
                <AppSettingsProvider>
                  <DocumentTitleHandler
                    handler={({ action, params, resource }) => {
                      const id = params?.id ?? "";

                      const actionPrefixMatcher = {
                        create: "Tạo mới ",
                        clone: `#${id} Nhân bản ${resource?.meta?.label}`,
                        edit: `#${id} Sửa ${resource?.meta?.label}`,
                        show: `#${id} Xem ${resource?.meta?.label}`,
                        list: `${resource?.meta?.label}`,
                      };

                      const suffix = " | AI-CRM";
                      const title =
                        actionPrefixMatcher[action || "list"] + suffix;

                      return title;
                    }}
                  />
                  <Router />
                  <RefineKbar />
                  <UnsavedChangesNotifier />
                  <AppToast />
                </AppSettingsProvider>
              </Refine>
              <DevtoolsPanel />
            </DevtoolsProvider>
            {/* </ConfigProvider> */}
          </AntdApp>
        </ColorModeContextProvider>
      </RefineKbarProvider>
    </BrowserRouter>
  );
}

export default App;
