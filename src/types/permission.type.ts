export enum Permission {
  /** SuperAdmin có quyền truy cập không hạn chế vào tất cả các chức năng */
  SuperAdmin = "SuperAdmin",
  /** Leader có quyền truy cập dữ liệu theo Leader */
  Leader = "Leader",
  /** Cấp quyền truy cập dữ liệu theo Sales */
  Sale = "Sale",
  /** Cập nhật cấu hình hệ thống */
  EditGlobalSettings = "EditGlobalSettings",
  /** Cấp quyền để xem người dùng */
  ListUsers = "ListUsers",
  /** Cấp quyền để tạo mới người dùng */
  CreateUsers = "CreateUsers",
  /** Cấp quyền để cập nhật người dùng */
  EditUsers = "EditUsers",
  /** Cấp quyền để xóa người dùng */
  DeleteUsers = "DeleteUsers",
  /** Cấp quyền để xem vai trò */
  ListRoles = "ListRoles",
  /** Cấp quyền để tạo mới vai trò */
  CreateRoles = "CreateRoles",
  /** Cấp quyền để cập nhật vai trò */
  EditRoles = "EditRoles",
  /** Cấp quyền để xóa vai trò */
  DeleteRoles = "DeleteRoles",
}
