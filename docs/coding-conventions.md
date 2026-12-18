# Quy ước mã nguồn

## Ngôn ngữ & Type

- Toàn bộ code viết bằng **TypeScript** (`strict` qua cấu hình `tsconfig.json`).
- Type riêng của từng feature đặt cạnh feature, ví dụ:
  - `src/pages/chat/types/chat.ts`
  - `src/pages/leads/type.ts`
  - `src/pages/organizations/types.ts`
- Type dùng chung đặt tại `src/types/`.

## UI

- Ưu tiên **Ant Design 5** (`antd`) làm component chính; KHÔNG dùng Tailwind hay CSS thuần nếu không cần.
- Style tùy biến dùng `antd-style` (`createStyles`) — xem ví dụ `ChatContactPanel.tsx`.
- Icon lấy từ `@ant-design/icons`.
- UI chuẩn Refine (`ThemedLayout`, `List`, `useForm`...) dùng cho các trang CRUD.

## Dữ liệu

- Dùng Refine hooks: `useList`, `useForm`, `useCreate`, `useCustom`, `useInvalidate` — tránh gọi fetch thủ công.
- Sau khi mutate, invalidate resource liên quan (`invalidates: ["list" | "detail"]`).
- Ngày giờ dùng **dayjs**, format hiển thị chuẩn `DD/MM/YYYY HH:mm`.

## Tổ chức file

- Trang theo feature đặt trong `src/pages/<feature>/`.
- Component dùng chung đặt trong `src/components/`.
- Helper thuần đặt trong `src/helpers/` (ví dụ `color.helper.ts`).
- Refine providers đặt trong `src/providers/`.

## Linter

- Chạy `npm run lint` (Biome, cấu hình `biome.jsonc`).
- Biome được tích hợp sẵn vào Vite qua `vite-plugin-biome`.

## Ngôn ngữ giao diện

- Nhãn UI tiếng Việt (ví dụ: "Thông tin chi tiết", "Thêm ghi chú", "Làm mới").
- Tiêu đề trang do `DocumentTitleHandler` trong `App.tsx` sinh tự động, hậu tố ` | AI-CRM`.