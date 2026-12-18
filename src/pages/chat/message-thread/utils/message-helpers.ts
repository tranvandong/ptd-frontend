import type { Message } from "../../types/chat";

export function formatMessageTime(d: string): string {
  return new Date(d).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getImageUrl(msg: Message): string | null {
  if (msg.contentType === "image" && msg.content) {
    if (msg.content.startsWith("http")) return msg.content;
    try {
      const p = JSON.parse(msg.content);
      return p.href || p.thumb || p.hdUrl || null;
    } catch {
      /* */
    }
  }
  if (msg.content?.startsWith("{")) {
    try {
      const p = JSON.parse(msg.content);
      const href = p.href || p.thumb || "";
      if (href && /\.(jpg|jpeg|png|webp|gif)/i.test(href)) return href;
      if (href && href.includes("zdn.vn") && !p.params?.includes("fileExt"))
        return href;
    } catch {
      /* */
    }
  }
  return null;
}

export function getFileInfo(
  msg: Message,
): { name: string; size: string; href: string } | null {
  if (!msg.content?.startsWith("{")) return null;
  try {
    const p = JSON.parse(msg.content);
    const params =
      typeof p.params === "string" ? JSON.parse(p.params) : p.params;
    if (params?.fileExt || params?.fType === 1) {
      const bytes = parseInt(params.fileSize || "0");
      const size =
        bytes > 1048576
          ? `${(bytes / 1048576).toFixed(1)} MB`
          : `${Math.round(bytes / 1024)} KB`;
      return {
        name: p.title || `file.${params.fileExt || "unknown"}`,
        size,
        href: p.href || "",
      };
    }
  } catch {
    /* */
  }
  return null;
}

export function parseDisplayContent(content: string | null): string {
  if (!content) return "";
  if (!content.startsWith("{")) return content;
  try {
    const p = JSON.parse(content);
    if (p.title && p.href) return `🔗 ${p.title}`;
    if (p.title) return p.title;
    if (p.href) return `🔗 ${p.description || p.href}`;
    return content;
  } catch {
    return content;
  }
}

export function isReminderMessage(msg: Message): boolean {
  if (!msg.content) return false;
  try {
    const p = JSON.parse(msg.content);
    return p.action === "msginfo.actionlist";
  } catch {
    return false;
  }
}

export function getReminderTitle(msg: Message): string {
  try {
    return JSON.parse(msg.content!).title || "";
  } catch {
    return msg.content || "";
  }
}

export function getReminderTime(msg: Message): string | null {
  try {
    const p = JSON.parse(msg.content!);
    const params =
      typeof p.params === "string" ? JSON.parse(p.params) : p.params;
    for (const h of params?.highLightsV2 || []) {
      if (h.ts > 1e12)
        return new Date(h.ts).toLocaleString("vi-VN", {
          weekday: "long",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
    }
  } catch {
    /* */
  }
  return null;
}
