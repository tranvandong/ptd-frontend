# Kiến trúc

## Cấu trúc thư mục

```
src/
├── index.tsx              # Entry point
├── App.tsx                # Root: BrowserRouter + Refine + providers
├── Router.tsx             # Định nghĩa routes (React Router)
├── resources.tsx          # Danh sách resources cho Refine
├── acessController.ts     # Casbin RBAC model
├── polyfills.ts           # Polyfills (buffer → global)
├── components/            # Component dùng chung (Header, app-icon...)
├── contexts/              # React contexts (color-mode...)
├── helpers/               # Helper functions (color.helper...)
├── pages/                 # Các trang theo feature:
│   ├── chat/              # Trang chat (Conversation, Message, ChatContactPanel...)
│   ├── leads/             # Leads
│   ├── login|register|forgotPassword/
│   ├── organizations/     # Đơn vị (cây tổ chức, ltree path)
│   ├── roles/             # Vai trò
│   ├── users/             # Tài khoản
│   └── website-config/
├── providers/             # Refine providers:
│   ├── auth               # Auth provider (login/logout/check)
│   ├── data               # Data provider (NestJS CRUD API)
│   ├── accessControl      # Access control (Casbin)
│   ├── notification       # Notification
│   └── AppSetting         # Cấu hình app (siteName...)
└── types/                 # Kiểu dùng chung
```

## Luồng khởi tạo

1. `index.tsx` render `<App />`.
2. `App.tsx` bọc ứng dụng theo thứ tự: `BrowserRouter` → `RefineKbarProvider` → `ColorModeContextProvider` → `AntdApp` → `DevtoolsProvider` → `Refine`.
3. `Refine` nhận các providers: `dataProvider`, `authProvider`, `accessControlProvider`, `notificationProvider`, `routerProvider`, cùng danh sách `resources`.
4. Options quan trọng: `syncWithLocation: true`, `warnWhenUnsavedChanges: true`, `liveMode: "auto"`.

## Routing

- Routes nằm trong `src/Router.tsx`.
- Nhóm route bên trong `<Authenticated>` + `ThemedLayout` (Header, Sider) — yêu cầu đăng nhập.
- Nhóm route công khai: `/login`, `/register`, `/forgot-password`.
- Mỗi route được bọc `<CanAccess resource=... action=...>` — kiểm tra quyền qua accessControlProvider trước khi render.
- Route mặc định điều hướng đến resource `leads` (`<NavigateToResource resource="leads" />`).

## Resources

Khai báo trong `src/resources.tsx`, gồm: `dashboard`, `chat`, `users`, `config` (nhóm cha), `roles`, `organizations`, `website-config`. Mỗi resource có `meta.label` (tiếng Việt) và `meta.icon`.

## Phân quyền (Casbin)

Model RBAC trong `src/acessController.ts`:

- Request: `sub, obj, act`
- Policy: `sub, obj, act, eft` (cho phép allow/deny tường minh)
- Roles: `g = _, _` (kế thừa vai trò)
- Matcher: `keyMatch` cho object path, `regexMatch` cho action.

## Real-time & API

- Vite proxy `/api` và `/socket.io` (kèm WebSocket) tới `VITE_BACKEND_TARGET` — xem `vite.config.ts`.
- Frontend dùng `socket.io-client` cho tính năng chat real-time; Refine `liveMode: "auto"` cho dữ liệu live.