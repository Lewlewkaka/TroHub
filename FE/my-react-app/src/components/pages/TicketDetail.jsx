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

  return (
    <div className="w-full min-h-[calc(100vh-120px)] bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-6 sm:p-8 shadow-xs space-y-6">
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
      />

      {/* 2. NỘI DUNG EMAIL GỐC */}
      <GmailMessage
        senderName={ticket?.senderName || "Người dùng"}
        senderEmail={ticket?.senderEmail || "user@student.ctu.edu.vn"}
        recipientName="Ban Quản Trị"
        recipientEmail="support@trohub.vn"
        createdAt={ticket?.createdAt}
        content={ticket?.description}
        onReply={() => setIsReplying(true)}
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
          const isMe = reply.authorId === user?.id;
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
                  isMe ? user?.email || "admin@trohub.vn" : "staff@trohub.vn"
                }
                recipientName={ticket?.senderName || "Người dùng"}
                recipientEmail={
                  ticket?.senderEmail || "user@student.ctu.edu.vn"
                }
                createdAt={reply.createdAt}
                content={reply.content}
                onReply={() => setIsReplying(true)}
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
