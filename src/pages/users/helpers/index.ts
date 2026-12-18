import { USER_STATUS_SOURCE } from "../constants";
import type { UserStatus } from "../types";

export function getUserStatusLabel(status: UserStatus): string {
    return (
        USER_STATUS_SOURCE.find((s) => s.value.toString() === status.toString())?.label ?? ""
    );
}