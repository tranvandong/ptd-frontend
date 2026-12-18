# Tech Stack

Dự án **AI-CRM** là ứng dụng React SPA được xây dựng bằng Refine + Ant Design.

## Core

- **React 19** (`react`, `react-dom`) — thư viện UI
- **TypeScript 6** — toàn bộ mã nguồn được viết bằng TypeScript (`tsconfig.json`, kiểm tra kiểu qua `tsc --noEmit` trong script build)
- **Vite 8** (`vite`, `@vitejs/plugin-react`) — dev server và bundler
  - `vite-plugin-svgr` — import SVG dưới dạng React component
  - `vite-plugin-biome` — tích hợp Biome vào pipeline build
- **Biome 2** (`@biomejs/biome`) — linter/formatter (`npm run lint`)

## Refine (framework admin)

- `@refinedev/core` — lõi: dataProvider, authProvider, accessControlProvider, hooks (`useList`, `useForm`, `useCreate`, `useInvalidate`, `useCustom`...)
- `@refinedev/antd` — component UI theo chuẩn Refine (`ThemedLayout`, `ThemedSider`, `List`...)
- `@refinedev/react-router` — router provider, `UnsavedChangesNotifier`, `DocumentTitleHandler`
- `@refinedev/nestjsx-crud` — data provider kết nối backend NestJS/strapi-style
- `@refinedev/kbar` — thanh lệnh nhanh (Ctrl+K)
- `@refinedev/devtools` — panel debug
- `@refinedev/cli` — script `refine dev` / `refine build`

## UI & Styling

- **Ant Design 5** (`antd`) — component chính (Table, Form, Card, Collapse, Avatar, Tag...)
- **antd-style** — tạo styles theo CSS-in-JS (`createStyles`)
- `@ant-design/icons` — bộ icon
- `@ant-design/charts` — biểu đồ
- `react-perfect-scrollbar` — cuộn tùy biến
- `@uiw/react-md-editor` — editor markdown

## Dữ liệu & State

- **Zustand** — client state store
- **dayjs** — xử lý ngày giờ
- **xlsx** — xuất/nhập Excel
- **socket.io-client** — real-time (proxy `/socket.io` trong `vite.config.ts`)
- `@dnd-kit/*` — kéo thả (core, sortable, modifiers)
- `@fullcalendar/*` — lịch (core, react, daygrid, timegrid, list, interaction)

## Bảo mật & Phân quyền

- **casbin** — RBAC model (`sub, obj, act`), được định nghĩa trong `src/acessController.ts`

## Khác

- `react-router` 7 — điều hướng
- `react-toastify` — thông báo toast
- `buffer` — polyfill (xem `src/polyfills.ts`)