# Getting Started

## Yêu cầu

- Node.js (khuyến nghị LTS mới)
- Backend API đang chạy (NestJS), địa chỉ cấu hình qua `VITE_BACKEND_TARGET`

## Biến môi trường

Tạo file `.env` ở thư mục gốc:

```
VITE_BACKEND_TARGET=http://localhost:3000
```

Vite proxy `/api` và `/socket.io` (WebSocket) tới địa chỉ này — xem `vite.config.ts`.

## Scripts

```bash
npm run dev     # Chạy dev server (refine dev)
npm run build   # Kiểm tra type (tsc --noEmit) + build production (refine build)
npm run start   # Chạy production server
npm run lint    # Lint với Biome
```

## Docker

Repo có sẵn `Dockerfile` ở thư mục gốc để đóng gói ứng dụng.

## Quy trình phát triển nhanh

1. `npm install`
2. Cấu hình `VITE_BACKEND_TARGET`
3. `npm run dev` và mở URL do Vite cung cấp
4. Trước khi commit: `npm run lint` và `npm run build` để chắc chắn qua type-check