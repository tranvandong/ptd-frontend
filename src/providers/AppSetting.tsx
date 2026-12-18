import {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
} from "react";
import viVN from "antd/locale/vi_VN";
import { useCustom, useApiUrl } from "@refinedev/core";
import { ConfigProvider, theme } from "antd";
import { DEFAULT_COLOR, THEME_COLOR_MAP } from "../shared/constants/theme";
import { ColorModeContext } from "../contexts/color-mode";

interface AppSettingItem {
  settingKey: string;
  valuePlain: string | null;
}

interface AppSettings {
  logo: string | null;
  themeColor: string | null;
  siteName: string | null;
}

interface AppSettingsContextValue {
  settings: AppSettings;
  isLoading: boolean;
  refetch: () => void;
  setPreviewColor: (color: string | null) => void;
}

const defaultSettings: AppSettings = {
  logo: null,
  themeColor: null,
  siteName: null,
};

const AppSettingsContext = createContext<AppSettingsContextValue>({
  settings: defaultSettings,
  isLoading: true,
  refetch: null,
  setPreviewColor: null,
});

const SETTING_KEYS = {
  LOGO: "website_logo",
  THEME_COLOR: "website_theme_color",
  SITE_NAME: "website_name",
} as const;

const getVal = (items: AppSettingItem[], key: string) =>
  items.find((s) => s.settingKey === key)?.valuePlain ?? null;

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const apiUrl = useApiUrl();
  const [previewColor, setPreviewColor] = useState<string | null>(null);
  const { mode } = useContext(ColorModeContext);

  const { query } = useCustom<AppSettingItem[]>({
    url: `${apiUrl}/app-settings`,
    method: "get",
    queryOptions: {
      staleTime: 5 * 60 * 1000, // cache 5 phút, không refetch liên tục
    },
  });

  const items = query.data?.data ?? [];

  const settings: AppSettings = {
    logo: getVal(items, SETTING_KEYS.LOGO),
    themeColor: getVal(items, SETTING_KEYS.THEME_COLOR),
    siteName: getVal(items, SETTING_KEYS.SITE_NAME),
  };

  // preview có priority cao hơn setting đã lưu
  const activeLabel = previewColor ?? settings.themeColor;
  const colorPrimary = THEME_COLOR_MAP[activeLabel ?? ""] ?? DEFAULT_COLOR;


  const { darkAlgorithm, defaultAlgorithm } = theme;

  return (
    <AppSettingsContext.Provider
      value={{
        settings,
        isLoading: query.isLoading,
        refetch: query.refetch,
        setPreviewColor,
      }}
    >
      <ConfigProvider
        theme={{
          algorithm: mode === "dark" ? darkAlgorithm : defaultAlgorithm, // ← sync với ColorMode
          token: {
            colorPrimary,
          },
          components: {
            Form: {
              itemMarginBottom: 8,
            },
          },
        }}
        locale={viVN}
      >
        {children}
      </ConfigProvider>
    </AppSettingsContext.Provider>
  );
}

export const useAppSettings = () => useContext(AppSettingsContext);
