import React, { useState, useEffect } from "react";
import api from "../util/api";
import { useUser } from "../../context/UserContext";

// UI Components theo phong cách Gmail
import GmailHeader from "../ui/GmailHeader";
import GmailMessage from "../ui/GmailMessage";
import GmailActionButtons from "../ui/GmailActionButtons";
import GmailReplyComposer from "../ui/GmailReplyComposer";
import { AlertCircle, Check, Loader2 } from "lucide-react";

export default function TicketDetail({
  ticket: initialTicket,
  onBack,
  onTicketUpdated,
}) {
  const { user } = useUser();
  const [ticket, setTicket] = useState(initialTicket);
  const [replies, setReplies] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(true);
  const [isReplying, setIsReplying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Tải danh sách phản hồi
  const fetchReplies = async () => {
    setLoadingReplies(true);
    try {
      const data = await api.get(`/api/ticket/${ticket.id}/replies`);
      setReplies(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi khi tải phản hồi:", err);
    } finally {
      setLoadingReplies(false);
    }
  };

  useEffect(() => {
    if (ticket?.id) {
      fetchReplies();
    }
  }, [ticket?.id]);

  // Xử lý gửi phản hồi
  const handleSendReply = async (content) => {
    setIsSubmitting(true);
    try {
      const newReply = await api.post(`/api/ticket/${ticket.id}/replies`, {
        content,
      });

      setReplies((prev) => [...prev, newReply]);
      setIsReplying(false);

      // Nếu đang là OPEN thì tự động chuyển sang IN_PROGRESS
      let updatedTicket = {
        ...ticket,
        replyCount: (ticket.replyCount || 0) + 1,
      };

      if (ticket.status === "OPEN") {
        try {
          const res = await api.put(`/api/ticket/${ticket.id}`, {
            status: "IN_PROGRESS",
          });
          updatedTicket.status = res.status;
        } catch {
          // Bỏ qua lỗi đổi trạng thái nếu không quan trọng
        }
      }

      setTicket(updatedTicket);
      if (onTicketUpdated) onTicketUpdated(updatedTicket);
      showToast("Đã gửi phản hồi thành công!");
    } catch (err) {
      console.error("Lỗi khi gửi phản hồi:", err);
      showToast(
        "Gửi phản hồi thất bại: " + (err.message || "Vui lòng thử lại"),
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Admin hoặc Chủ trọ mới được đổi trạng thái xử lý
  const canManage = user?.role === "SUPER_ADMIN" || user?.role === "LANDLORD";
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const handleUpdateStatus = async (newStatus) => {
    if (isUpdatingStatus || !ticket?.id) return;
    setIsUpdatingStatus(true);
    try {
      const res = await api.put(`/api/ticket/${ticket.id}`, {
        status: newStatus,
      });
      const updatedTicket = { ...ticket, status: res?.status || newStatus };
      setTicket(updatedTicket);
      if (onTicketUpdated) onTicketUpdated(updatedTicket);
      showToast(
        newStatus === "RESOLVED"
          ? "Đã đánh dấu yêu cầu là đã giải quyết!"
          : "Đã đóng yêu cầu!",
      );
    } catch (err) {
      console.error("Lỗi khi cập nhật trạng thái:", err);
      showToast(
        "Cập nhật trạng thái thất bại: " + (err.message || "Vui lòng thử lại"),
        "error",
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-120px)] bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200/80 dark:border-neutral-800 p-6 sm:p-8 shadow-xs space-y-6">
      {/* Toast thông báo */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold shadow-xl transition-all animate-in fade-in slide-in-from-top-4 ${
            toast.type === "error"
              ? "bg-rose-600 text-white"
              : "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-rose-200" />
          ) : (
            <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* 1. HEADER (Tiêu đề email, nút Back, nút In, Mở cửa sổ mới) */}
      <GmailHeader
        title={ticket?.title}
        status={ticket?.status}
        onBack={onBack}
        onResolve={canManage ? () => handleUpdateStatus("RESOLVED") : undefined}
        onClose={canManage ? () => handleUpdateStatus("CLOSED") : undefined}
      />

      {/* 2. NỘI DUNG EMAIL GỐC */}
      <GmailMessage
        senderName={ticket?.senderName || "Người dùng"}
        senderEmail={ticket?.senderEmail || "user@student.ctu.edu.vn"}
        recipientName={ticket?.assigneeName || "Ban Quản Trị"}
        recipientEmail={ticket?.assigneeEmail || "support@trohub.vn"}
        createdAt={ticket?.createdAt}
        content={ticket?.description}
        onReply={() => setIsReplying(true)}
        avatarUrl={ticket?.senderAvatar}
        avatarBg="bg-[#c0392b]"
      />

      {/* 3. CÁC PHẢN HỒI TIẾP THEO TRONG THREAD */}
      {loadingReplies ? (
        <div className="flex items-center gap-2 pl-13 py-4 text-xs text-neutral-400">
          <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
          <span>Đang tải phản hồi...</span>
        </div>
      ) : (
        replies.map((reply) => {
          const isMe = String(reply.authorId) === String(user?.id);
          // Nếu người trả lời chính là người tạo ticket -> gửi cho người nhận (assignee)
          // Ngược lại (staff trả lời) -> gửi cho người tạo ticket
          const fromTicketOwner =
            String(reply.authorId) === String(ticket?.createdBy);
          const toName = fromTicketOwner
            ? ticket?.assigneeName || "Ban Quản Trị"
            : ticket?.senderName || "Người dùng";
          const toEmail = fromTicketOwner
            ? ticket?.assigneeEmail || "support@trohub.vn"
            : ticket?.senderEmail || "user@student.ctu.edu.vn";

          return (
            <div
              key={reply.id}
              className="border-t border-neutral-100 dark:border-neutral-800/80 pt-4"
            >
              <GmailMessage
                senderName={
                  reply.authorName || (isMe ? "Tôi" : "Quản trị viên")
                }
                senderEmail={
                  reply.authorEmail ||
                  (isMe ? user?.email || "admin@trohub.vn" : "staff@trohub.vn")
                }
                recipientName={toName}
                recipientEmail={toEmail}
                createdAt={reply.createdAt}
                content={reply.content}
                onReply={() => setIsReplying(true)}
                avatarUrl={reply.authorAvatar}
                avatarBg={isMe ? "bg-[#0b57d0]" : "bg-[#2e7d32]"}
              />
            </div>
          );
        })
      )}

      {/* 4. KHUNG HÀNH ĐỘNG / SOẠN THẢO TRẢ LỜI */}
      <div className="border-t border-neutral-100 dark:border-neutral-800/80 pt-4">
        {!isReplying ? (
          <GmailActionButtons
            onReply={() => setIsReplying(true)}
            onForward={() => setIsReplying(true)}
            onShare={() => showToast("Đã sao chép liên kết cuộc trò chuyện!")}
          />
        ) : (
          <GmailReplyComposer
            recipientEmail={
              ticket?.senderEmail || "ducb2410663@student.ctu.edu.vn"
            }
            senderName={user?.name || "Lam Gia Huy"}
            senderAvatar={user?.avatar}
            avatarBg="bg-[#c0392b]"
            onSend={handleSendReply}
            onDiscard={() => setIsReplying(false)}
            isSubmitting={isSubmitting}
          />
        )}
      </div>
    </div>
  );
}
