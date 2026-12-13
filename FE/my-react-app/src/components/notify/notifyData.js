import { CreditCard, LifeBuoy, Megaphone, Settings2 } from "lucide-react";

export const TYPE_INFO = {
  ANNOUNCEMENT: {
    label: "Thông báo chung",
    icon: Megaphone,
    color: "text-[#2b6cb0] dark:text-[#61afef]",
    tone:
      "bg-[#61afef]/10 text-[#2b6cb0] border-[#61afef]/30 dark:text-[#61afef]",
    bar: "bg-[#61afef]",
  },
  SYSTEM: {
    label: "Hệ thống",
    icon: Settings2,
    color: "text-[#8e44ad] dark:text-[#c678dd]",
    tone:
      "bg-[#c678dd]/10 text-[#8e44ad] border-[#c678dd]/30 dark:text-[#c678dd]",
    bar: "bg-[#c678dd]",
  },
  BILLING: {
    label: "Thanh toán",
    icon: CreditCard,
    color: "text-[#9a6700] dark:text-[#e5c07b]",
    tone:
      "bg-[#e5c07b]/10 text-[#9a6700] border-[#e5c07b]/30 dark:text-[#e5c07b]",
    bar: "bg-[#e5c07b]",
  },
  TICKET: {
    label: "Hỗ trợ",
    icon: LifeBuoy,
    color: "text-[#2f7d32] dark:text-[#98c379]",
    tone:
      "bg-[#98c379]/10 text-[#2f7d32] border-[#98c379]/30 dark:text-[#98c379]",
    bar: "bg-[#98c379]",
  },
};

export const SCOPE_OPTIONS = [
  { value: "ANNOUNCEMENT", label: "Thông báo chung" },
  { value: "SYSTEM", label: "Hệ thống" },
  { value: "BILLING", label: "Thanh toán" },
  { value: "TICKET", label: "Hỗ trợ" },
];

export const TABS = [
  { id: "ALL", label: "Tất cả" },
  { id: "UNREAD", label: "Chưa đọc" },
  { id: "READ", label: "Đã đọc" },
  { id: "SENT", label: "Đã gửi" },
];

export const INITIAL_FORM = {
  type: "ANNOUNCEMENT",
  title: "",
  content: "",
  receiverIds: [],
};

export function getTypeInfo(type) {
  return TYPE_INFO[type] || TYPE_INFO.ANNOUNCEMENT;
}

export function formatDateTime(value) {
  return value ? new Date(value).toLocaleString("vi-VN") : "Vừa xong";
}

export function mapNotification(item) {
  return {
    id: item.id,
    title: item.title,
    content: item.content,
    type: item.type || "ANNOUNCEMENT",
    isRead: item.isRead,
    senderId: item.senderId || null,
    senderName: item.senderName || "Hệ thống",
    createdAtLabel: formatDateTime(item.createdAt),
  };
}
