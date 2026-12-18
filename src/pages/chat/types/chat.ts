import { LeadRecord } from "../../leads/type";

export interface ZaloAccount {
  id: string;
  displayName: string;
  zaloUid?: string;
}

export interface Contact {
  id: string;
  fullName?: string;
  avatarUrl?: string;
  phone?: string;
  email?: string;
  source?: string;
  status?: string;
  firstContactDate?: string;
  nextAppointmentDate?: string;
  tags?: string[];
  notes?: string;
}

export interface Message {
  id: string;
  content: string | null;
  contentType: string;
  senderType: "self" | "contact" | string;
  senderName?: string;
  sentAt: string;
  isDeleted?: boolean;
}

export interface Conversation {
  id: string;
  threadType: "direct" | "group";
  lead?: LeadRecord;
  zaloAccount?: ZaloAccount;
  messages?: Message[];
  lastMessageAt: string | null;
  unreadCount: number;
}

export interface Appointment {
  id: string;
  appointmentDate: string;
  appointmentTime: string | null;
  type: string | null;
  status: string;
  notes: string | null;
}

export interface Order {
  id: string;
  orderCode: string;
  totalAmount: number;
  status: string;
  notes?: string;
  createdAt: string;
}
