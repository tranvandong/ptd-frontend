import {
  useApiUrl,
  useCustom,
  useNotification,
  useUpdate,
} from "@refinedev/core";
import {
  Card,
  Input,
  Button,
  Typography,
  Space,
  Flex,
  Tooltip,
  InputRef,
  message,
  Upload,
  UploadProps,
} from "antd";
import {
  SaveOutlined,
  CheckOutlined,
  EditOutlined,
  UploadOutlined,
  LoadingOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@refinedev/antd";
import { useAppSettings } from "../../providers/AppSetting";
import { tokenStore } from "../../auth/token";

const { Text } = Typography;

// ── Types ──────────────────────────────────────────────────────────────────

interface AppSettingItem {
  id: string;
  settingKey: string;
  valuePlain: string | null;
}

// ── Constants ──────────────────────────────────────────────────────────────

const SETTING_KEYS = {
  THEME_COLOR: "website_theme_color",
  SITE_NAME: "website_name",
  LOGO: "website_logo",
} as const;

const THEME_COLORS: { label: string; hex: string }[] = [
  { label: "Blue", hex: "#1677ff" },
  { label: "Purple", hex: "#722ed1" },
  { label: "Magenta", hex: "#eb2f96" },
  { label: "Red", hex: "#f5222d" },
  { label: "Orange", hex: "#fa8c16" },
  { label: "Yellow", hex: "#fadb14" },
  { label: "Green", hex: "#52c41a" },
];

// ── ThemeColorConfig ───────────────────────────────────────────────────────

interface ThemeColorConfigProps {
  setting: AppSettingItem;
}

function ThemeColorConfig({ setting }: ThemeColorConfigProps) {
  const { refetch: refetchSettings } = useAppSettings();

  const {
    mutate,
    mutation: { isPending },
  } = useUpdate({
    resource: "app-settings",
    id: setting.id,
    successNotification: () => {
      refetchSettings();
      return {
        message: "Đã lưu màu theme",
        type: "success",
      };
    },
  });

  const currentColor = setting.valuePlain || THEME_COLORS[0].label;

  const handleSelect = (label: string) => {
    if (label === currentColor || isPending) return;
    mutate({ values: { valuePlain: label } });
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <Space direction="vertical" size={0} style={{ marginBottom: 8 }}>
        <Text strong>Màu sắc</Text>
      </Space>
      <Flex gap={8} wrap="wrap" style={{ marginBottom: 4 }}>
        {THEME_COLORS.map(({ label, hex }) => {
          const selected = currentColor === label;
          return (
            <Tooltip key={hex} title={label}>
              <div
                onClick={() => handleSelect(label)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 6,
                  background: hex,
                  cursor: isPending ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: selected
                    ? `2.5px solid ${hex}`
                    : "2.5px solid transparent",
                  outlineOffset: 2,
                  transition: "outline 0.15s, transform 0.12s, opacity 0.15s",
                  transform: selected ? "scale(1.12)" : "scale(1)",
                  boxShadow: selected ? `0 0 0 1px #fff inset` : undefined,
                  opacity: isPending ? 0.6 : 1,
                }}
              >
                {selected && (
                  <CheckOutlined
                    style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}
                  />
                )}
              </div>
            </Tooltip>
          );
        })}
      </Flex>
      <Text type="secondary">Chọn màu sắc chủ đạo cho toàn bộ trang web.</Text>
    </div>
  );
}

// ── SiteNameConfig ─────────────────────────────────────────────────────────

interface SiteNameConfigProps {
  setting: AppSettingItem;
}

function SiteNameConfig({ setting }: SiteNameConfigProps) {
  const { refetch: refetchSettings } = useAppSettings();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(setting.valuePlain ?? "");
  const inputRef = useRef<InputRef>(null);

  const {
    mutate,
    mutation: { isPending },
  } = useUpdate({
    resource: "app-settings",
    id: setting.id,
    successNotification: () => ({
      message: "Đã lưu tên website",
      type: "success",
    }),
  });

  useEffect(() => {
    setValue(setting.valuePlain ?? "");
  }, [setting.valuePlain]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
    }
  }, [editing]);

  const handleSave = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    mutate(
      { values: { valuePlain: trimmed } },
      {
        onSuccess: () => {
          setEditing(false);
          refetchSettings();
        },
      },
    );
  };

  const handleCancel = () => {
    setValue(setting.valuePlain ?? "");
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") handleCancel();
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <Space direction="vertical" size={0} style={{ marginBottom: 8 }}>
        <Text strong>Tên website</Text>
      </Space>

      {editing ? (
        <Flex gap={8} align="center">
          <Input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            // onBlur={handleSave}
            placeholder="Nhập tên website"
            style={{ maxWidth: 320 }}
            disabled={isPending}
          />
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={isPending}
            onClick={handleSave}
          >
            Lưu
          </Button>
          <Button onClick={handleCancel} disabled={isPending}>
            Hủy
          </Button>
        </Flex>
      ) : (
        <Flex gap={8} align="center">
          <Text style={{ fontSize: 14 }}>
            {setting.valuePlain || <Text type="secondary">Chưa đặt tên</Text>}
          </Text>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => setEditing(true)}
          />
        </Flex>
      )}

      <Text type="secondary" style={{ display: "block", marginTop: 4 }}>
        Hiển thị trên thanh sidebar, trang đăng nhập, và tiêu đề trang.
      </Text>
    </div>
  );
}

// ── LogoConfig ─────────────────────────────────────────────────────────────

// ── LogoConfig ─────────────────────────────────────────────────────────────

interface LogoConfigProps {
  setting: AppSettingItem | undefined;
}

function LogoConfig({ setting }: LogoConfigProps) {
  const apiUrl = useApiUrl();
  const { open } = useNotification();
  const { refetch: refetchSettings } = useAppSettings();
  const [loading, setLoading] = useState(false);

  // Hiển thị preview: ưu tiên URL từ server, fallback về base64 khi vừa upload xong
  const logoUrl = setting?.valuePlain
    ? `${apiUrl}${setting.valuePlain}` // hoặc prefix domain nếu cần
    : null;

  const beforeUpload = (file: File) => {
    const allowed = ["image/jpeg", "image/png", "image/svg+xml", "image/webp"];
    if (!allowed.includes(file.type)) {
      message.error("Chỉ chấp nhận file PNG, JPG, SVG, WebP!");
      return Upload.LIST_IGNORE;
    }
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error("Ảnh phải nhỏ hơn 5MB!");
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  const handleChange: UploadProps["onChange"] = (info) => {
    console.log(info);
    if (info.file.status === "uploading") {
      setLoading(true);
      return;
    }
    if (info.file.status === "done") {
      setLoading(false);
      open({ message: "Upload logo thành công", type: "success" });
      refetchSettings();
    }
    if (info.file.status === "error") {
      setLoading(false);
      open({ message: "Upload logo thất bại", type: "error" });
    }
  };

  const uploadButton = (
    <button style={{ border: 0, background: "none" }} type="button">
      {loading ? <LoadingOutlined /> : <PlusOutlined />}
      <div style={{ marginTop: 8 }}>{logoUrl ? "Thay đổi" : "Tải lên"}</div>
    </button>
  );

  return (
    <div style={{ marginBottom: 16 }}>
      <Space direction="vertical" size={0} style={{ marginBottom: 8 }}>
        <Text strong>Logo website</Text>
      </Space>

      <Upload
        name="file"
        listType="picture-card"
        className="avatar-uploader"
        showUploadList={false}
        action={`${apiUrl}/app-settings/upload-logo`}
        beforeUpload={beforeUpload}
        onChange={handleChange}
        headers={{ Authorization: `Bearer ${tokenStore.get()}` }}
      >
        {logoUrl ? (
          <img
            draggable={false}
            src={logoUrl}
            alt="Logo"
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        ) : (
          uploadButton
        )}
      </Upload>

      <Text type="secondary" style={{ display: "block", marginTop: 4 }}>
        Hỗ trợ PNG, JPG, SVG, WebP. Tối đa 5MB.
      </Text>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────

export function WebsiteConfigPage() {
  const apiUrl = useApiUrl();

  const { query } = useCustom<AppSettingItem[]>({
    url: `${apiUrl}/app-settings`,
    method: "get",
  });

  const settings = query?.data?.data ?? [];

  const getSetting = (key: string) =>
    settings.find((s) => s.settingKey === key);

  const themeColorSetting = getSetting(SETTING_KEYS.THEME_COLOR);
  const siteNameSetting = getSetting(SETTING_KEYS.SITE_NAME);
  const logoSetting = getSetting(SETTING_KEYS.LOGO);

  return (
    <PageHeader title="Cấu hình website" subTitle="Cấu hình trang web của bạn">
      <Card>
        <LogoConfig setting={logoSetting} />
        {siteNameSetting && <SiteNameConfig setting={siteNameSetting} />}
        {themeColorSetting && <ThemeColorConfig setting={themeColorSetting} />}
      </Card>
    </PageHeader>
  );
}
