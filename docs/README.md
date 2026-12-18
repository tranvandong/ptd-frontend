# Tài liệu kỹ thuật — AI-CRM

Thư mục này chứa tài liệu kỹ thuật của dự án.

## Mục lục

- [Tech Stack](./tech-stack.md) — Công nghệ và thư viện sử dụng trong dự án
- [Kiến trúc](./architecture.md) — Cấu trúc thư mục, Refine, providers, routing và phân quyền
- [Quy ước mã nguồn](./coding-conventions.md) — TypeScript, Biome, cách tổ chức code
- [Getting Started](./getting-started.md) — Cài đặt, chạy dev, build, biến môi trường, Docker

## Tóm tắt nhanh

| Hạng mục | Công nghệ |
| --- | --- |
| Framework UI | React 19 + TypeScript |
| Framework admin | Refine (@refinedev/core + @refinedev/antd) |
| UI library | Ant Design 5 (antd) + antd-style |
| Bundler / Dev server | Vite |
| Routing | React Router 7 (qua @refinedev/react-router) |
| State | Zustand + Refine hooks |
| Phân quyền | Casbin (RBAC) |
| Linter / Formatter | Biome |