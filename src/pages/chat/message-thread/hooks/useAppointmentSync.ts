import { useCreate } from "@refinedev/core";
import { message as antMessage } from "antd";
import type { Message } from "../../types/chat";
import type { Conversation } from "../../types/chat";

export function useAppointmentSync(conversation: Conversation | null) {
  const { mutate: createAppointment } = useCreate();

  const syncAppointment = (msg: Message) => {
    if (!conversation?.lead?.id) {
      antMessage.error("Không có thông tin khách hàng");
      return;
    }
    try {
      const p = JSON.parse(msg.content!);
      const params =
        typeof p.params === "string" ? JSON.parse(p.params) : p.params;

      let appointmentDate: string | null = null;
      for (const h of params?.highLightsV2 || []) {
        if (h.ts > 1e12) {
          appointmentDate = new Date(h.ts).toISOString();
          break;
        }
      }

      if (!appointmentDate) {
        antMessage.warning("Không tìm thấy thời gian hẹn");
        return;
      }

      createAppointment(
        {
          resource: "appointments",
          values: {
            contactId: conversation.lead.id,
            appointmentDate,
            appointmentTime: new Date(appointmentDate).toLocaleTimeString(
              "vi-VN",
              { hour: "2-digit", minute: "2-digit" },
            ),
            type: "tai_kham",
            notes: `[Zalo] ${p.title || ""}`,
          },
        },
        {
          onSuccess: () => antMessage.success("Đã đồng bộ lịch hẹn thành công!"),
          onError: () => antMessage.error("Đồng bộ thất bại"),
        },
      );
    } catch {
      antMessage.error("Đồng bộ thất bại");
    }
  };

  return { syncAppointment };
}
