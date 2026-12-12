import React, { useState, useEffect } from "react";
import api from "../util/api";
import { uploadImages } from "../util/upload";
import { useUser } from "../../context/UserContext";

import GmailHeader from "../ui/GmailHeader";
import GmailMessage from "../ui/GmailMessage";
import GmailActionButtons from "../ui/GmailActionButtons";
import GmailReplyComposer from "../ui/GmailReplyComposer";
import { AlertCircle, Check, Loader2 } from "lucide-react";

export default function TicketDetail({
  ticket: initialTicket,
  onBack,
  onTicketUpdated,
  backLabel = "Hộp thư đến",
  className = "min-h-[calc(100vh-120px)]",
  replyToEmail,
}) {
  const { user } = useUser();
  const [ticket, setTicket] = useState(initialTicket);
  const [replies, setReplies] = useState([]);
  const [images, setImages] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(true);
  const [isReplying, setIsReplying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyFiles, setReplyFiles] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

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

  const fetchImages = async () => {
    try {
      const data = await api.get(`/api/ticket/${ticket.id}/images`);
      setImages(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi khi tải ảnh:", err);
    }
  };

  useEffect(() => {
    if (ticket?.id) {
      fetchReplies();
      fetchImages();
    }
  }, [ticket?.id]);

  const handleSendReply = async (content, files = []) => {
    setIsSubmitting(true);
    try {
      const imageUrls = files.length > 0 ? await uploadImages(files) : [];

      const newReply = await api.post(`/api/ticket/${ticket.id}/replies`, {
        content,
      });

      if (imageUrls.length > 0) {
        const added = await api.post(`/api/ticket/${ticket.id}/images`, {
          imageUrls,
          replyId: newReply.id,
        });
        setImages((prev) => [...prev, ...added]);
      }

      setReplies((prev) => [...prev, newReply]);
      setIsReplying(false);
      setReplyFiles([]);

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

  const ticketImages = images
    .filter((image) => !image.replyId)
    .map((image) => image.url);

  const imagesOfReply = (replyId) =>
    images
      .filter((image) => String(image.replyId) === String(replyId))
      .map((image) => image.url);

  return (
    <div className={`w-full ${className} bg-white dark:bg-neutral-900 rounded-md border border-neutral-200/80 dark:border-neutral-800 p-6 sm:p-8 shadow-xs space-y-6`}>
      
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-2 rounded-md px-4 py-3 text-xs font-semibold shadow-xl transition-all animate-in fade-in slide-in-from-top-4 ${
            toast.type === "error"
              ? "bg-[#e06c75] text-neutral-950"
              : "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-[#e06c75]" />
          ) : (
            <Check className="w-4 h-4 text-[#98c379]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      
      <GmailHeader
        title={ticket?.title}
        status={ticket?.status}
        onBack={onBack}
        backLabel={backLabel}
        onResolve={canManage ? () => handleUpdateStatus("RESOLVED") : undefined}
        onClose={canManage ? () => handleUpdateStatus("CLOSED") : undefined}
      />

      
      <GmailMessage
        senderName={ticket?.senderName || "Người dùng"}
        senderEmail={ticket?.senderEmail || "user@student.ctu.edu.vn"}
        recipientName={ticket?.assigneeName || "Ban Quản Trị"}
        recipientEmail={ticket?.assigneeEmail || "support@trohub.vn"}
        createdAt={ticket?.createdAt}
        content={ticket?.description}
        images={ticketImages}
        onReply={() => setIsReplying(true)}
        avatarUrl={ticket?.senderAvatar}
        avatarBg="bg-[#c0392b]"
      />

      
      {loadingReplies ? (
        <div className="flex items-center gap-2 pl-13 py-4 text-xs text-neutral-600 dark:text-neutral-400">
          <Loader2 className="w-4 h-4 animate-spin text-[#61afef]" />
          <span>Đang tải phản hồi...</span>
        </div>
      ) : (
        replies.map((reply) => {
          const isMe = String(reply.authorId) === String(user?.id);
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
                images={imagesOfReply(reply.id)}
                onReply={() => setIsReplying(true)}
                avatarUrl={reply.authorAvatar}
                avatarBg={isMe ? "bg-[#0b57d0]" : "bg-[#2e7d32]"}
              />
            </div>
          );
        })
      )}

      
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
              replyToEmail ||
              ticket?.senderEmail ||
              "ducb2410663@student.ctu.edu.vn"
            }
            senderName={user?.name || "Lam Gia Huy"}
            senderAvatar={user?.avatar}
            avatarBg="bg-[#c0392b]"
            files={replyFiles}
            onFilesChange={setReplyFiles}
            onSend={handleSendReply}
            onDiscard={() => {
              setIsReplying(false);
              setReplyFiles([]);
            }}
            isSubmitting={isSubmitting}
          />
        )}
      </div>
    </div>
  );
}
