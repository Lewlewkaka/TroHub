import React, { useState, useEffect, useCallback } from "react";
import api from "../util/api";
import { uploadImages } from "../util/upload";
import { useUser } from "../../context/UserContext";

import GmailHeader from "../ui/GmailHeader";
import GmailMessage from "../ui/GmailMessage";
import GmailActionButtons from "../ui/GmailActionButtons";
import GmailReplyComposer from "../ui/GmailReplyComposer";
import { AlertCircle, Check, Loader2 } from "lucide-react";

const MOCK_REPLIES = {
  "demo-1": [],
  "demo-2": [
    {
      id: "reply-2-1",
      ticketId: "demo-2",
      authorId: "self",
      authorRole: "LANDLORD",
      authorName: "Trần Thị Lan",
      authorEmail: "landlord@trohub.vn",
      content:
        "Chủ trọ đã nhận thông tin. Sẽ qua kiểm tra aptomat khu vực P.201 trong buổi sáng nay.",
      createdAt: "2026-11-06T08:30:00.000Z",
    },
    {
      id: "reply-2-2",
      ticketId: "demo-2",
      authorId: "tenant-2",
      authorRole: "TENANT",
      authorName: "Lâm Văn Hùng",
      authorEmail: "hung.lam@student.ctu.edu.vn",
      content: "Dạ em cảm ơn chủ trọ, em đang ở nhà nên chủ trọ qua lúc nào cũng được ạ.",
      createdAt: "2026-11-06T09:00:00.000Z",
    },
  ],
  "demo-3": [
    {
      id: "reply-3-1",
      ticketId: "demo-3",
      authorId: "self",
      authorRole: "LANDLORD",
      authorName: "Trần Thị Lan",
      authorEmail: "landlord@trohub.vn",
      content: "Chủ trọ đã mua bóng đèn mới, sẽ thay trong chiều nay.",
      createdAt: "2026-11-04T13:00:00.000Z",
    },
    {
      id: "reply-3-2",
      ticketId: "demo-3",
      authorId: "tenant-3",
      authorRole: "TENANT",
      authorName: "Nguyễn Kiều Anh",
      authorEmail: "anh.nguyen@student.ctu.edu.vn",
      content: "Dạ em thấy đèn đã sáng rồi, cảm ơn chủ trọ nhiều ạ.",
      createdAt: "2026-11-04T16:20:00.000Z",
    },
    {
      id: "reply-3-3",
      ticketId: "demo-3",
      authorId: "self",
      authorRole: "LANDLORD",
      authorName: "Trần Thị Lan",
      authorEmail: "landlord@trohub.vn",
      content: "Cảm ơn em đã phản hồi. Chủ trọ đánh dấu yêu cầu này đã giải quyết nhé.",
      createdAt: "2026-11-04T16:30:00.000Z",
    },
  ],
  "demo-4": [
    {
      id: "reply-4-1",
      ticketId: "demo-4",
      authorId: "admin-1",
      authorRole: "ADMIN",
      authorName: "Ban Quản Trị",
      authorEmail: "support@trohub.vn",
      content:
        "Ban quản trị đã đặt lại mật khẩu cho tài khoản của bạn. Vui lòng kiểm tra email để nhận mật khẩu tạm thời.",
      createdAt: "2026-11-02T11:45:00.000Z",
    },
  ],
  "demo-5": [],
};

export default function LandlordTicketDetail({
  ticket: initialTicket,
  isDemo = false,
  onBack,
  onTicketUpdated,
}) {
  const { user } = useUser();
  const [ticket, setTicket] = useState(initialTicket);
  const [replies, setReplies] = useState(() => MOCK_REPLIES[initialTicket?.id] || []);
  const [images, setImages] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(!isDemo);
  const [isReplying, setIsReplying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyFiles, setReplyFiles] = useState([]);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [toast, setToast] = useState(null);

  const isOwnTicket =
    ticket?.createdBy === "self" ||
    String(ticket?.createdBy) === String(user?.id);
  const ticketId = ticket?.id;

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchReplies = useCallback(async () => {
    if (!ticketId) return;

    if (isDemo) {
      setReplies(MOCK_REPLIES[ticketId] || []);
      setLoadingReplies(false);
      return;
    }

    setLoadingReplies(true);
    try {
      const data = await api.get(`/api/ticket/${ticketId}/replies`);
      setReplies(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi khi tải phản hồi:", err);
    } finally {
      setLoadingReplies(false);
    }
  }, [ticketId, isDemo]);

  useEffect(() => {
    if (ticketId) {
      // eslint-disable-next-line react/set-state-in-effect
      fetchReplies();
    }
  }, [ticketId, fetchReplies]);

  const fetchImages = useCallback(async () => {
    if (!ticketId || isDemo) return;
    try {
      const data = await api.get(`/api/ticket/${ticketId}/images`);
      setImages(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi khi tải ảnh:", err);
    }
  }, [ticketId, isDemo]);

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    fetchImages();
  }, [fetchImages]);

  const handleSendReply = async (content, files = []) => {
    setIsSubmitting(true);
    try {
      let newReply;

      if (isDemo) {
        newReply = {
          id: `reply-${Date.now()}`,
          ticketId: ticket.id,
          authorId: "self",
          authorRole: "LANDLORD",
          authorName: user?.name || "Chủ trọ",
          authorEmail: user?.email || "landlord@trohub.vn",
          content,
          createdAt: new Date().toISOString(),
        };
      } else {
        const imageUrls = files.length > 0 ? await uploadImages(files) : [];

        newReply = await api.post(`/api/ticket/${ticket.id}/replies`, {
          content,
        });

        if (imageUrls.length > 0) {
          const added = await api.post(`/api/ticket/${ticket.id}/images`, {
            imageUrls,
            replyId: newReply.id,
          });
          setImages((prev) => [...prev, ...added]);
        }
      }

      setReplies((prev) => [...prev, newReply]);
      setIsReplying(false);
      setReplyFiles([]);

      let updatedTicket = {
        ...ticket,
        replyCount: (ticket.replyCount || 0) + 1,
      };

      if (ticket.status === "OPEN") {
        if (isDemo) {
          updatedTicket.status = "IN_PROGRESS";
        } else {
          try {
            const res = await api.put(`/api/ticket/${ticket.id}`, {
              status: "IN_PROGRESS",
            });
            updatedTicket.status = res?.status || "IN_PROGRESS";
          } catch {
          }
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

  const handleUpdateStatus = async (newStatus) => {
    if (isUpdatingStatus || !ticket?.id) return;
    setIsUpdatingStatus(true);
    try {
      let updatedTicket;

      if (isDemo) {
        updatedTicket = { ...ticket, status: newStatus };
      } else {
        const res = await api.put(`/api/ticket/${ticket.id}`, {
          status: newStatus,
        });
        updatedTicket = { ...ticket, status: res?.status || newStatus };
      }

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

  const senderName =
    ticket?.senderName ||
    (isOwnTicket ? user?.name || "Bạn" : "Người thuê");
  const senderEmail =
    ticket?.senderEmail ||
    (isOwnTicket ? user?.email || "landlord@trohub.vn" : "tenant@trohub.vn");

  const recipientName = isOwnTicket
    ? ticket?.assigneeName || "Ban Quản Trị"
    : user?.name || "Chủ trọ";
  const recipientEmail = isOwnTicket
    ? ticket?.assigneeEmail || "support@trohub.vn"
    : user?.email || "landlord@trohub.vn";

  return (
    <div className="w-full min-h-[calc(100vh-120px)] bg-white dark:bg-neutral-900 rounded-md border border-neutral-200/80 dark:border-neutral-800 p-6 sm:p-8 shadow-xs space-y-6">
      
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
        onResolve={() => handleUpdateStatus("RESOLVED")}
        onClose={() => handleUpdateStatus("CLOSED")}
      />

      
      <GmailMessage
        senderName={senderName}
        senderEmail={senderEmail}
        recipientName={recipientName}
        recipientEmail={recipientEmail}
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
          const isMe =
            reply.authorId === "self" ||
            String(reply.authorId) === String(user?.id);
          const fromTicketOwner =
            String(reply.authorId) === String(ticket?.createdBy);

          const toName = fromTicketOwner
            ? isOwnTicket
              ? ticket?.assigneeName || "Ban Quản Trị"
              : user?.name || "Chủ trọ"
            : senderName;
          const toEmail = fromTicketOwner
            ? isOwnTicket
              ? ticket?.assigneeEmail || "support@trohub.vn"
              : user?.email || "landlord@trohub.vn"
            : senderEmail;

          const roleLabel =
            reply.authorRole === "LANDLORD"
              ? "Chủ trọ"
              : reply.authorRole === "ADMIN"
                ? "Ban quản trị"
                : "Người thuê";

          return (
            <div
              key={reply.id}
              className="border-t border-neutral-100 dark:border-neutral-800/80 pt-4"
            >
              <GmailMessage
                senderName={reply.authorName || (isMe ? "Tôi" : roleLabel)}
                senderEmail={
                  reply.authorEmail ||
                  (isMe ? user?.email || "landlord@trohub.vn" : toEmail)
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
            recipientEmail={isOwnTicket ? recipientEmail : senderEmail}
            senderName={user?.name || "Chủ trọ"}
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
