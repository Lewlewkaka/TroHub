import React, { useEffect, useState } from "react";
import { Star, MessageSquarePlus, Loader2, Check, LogOut } from "lucide-react";
import { fmtDate, fmtMoney } from "./profileFormat";
import Modal from "../ui/Modal";
import TenantCancelRoomModal from "../ui/contract/TenantCancelRoomModal";
import api from "../util/api";

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(star)}
          className="transition-transform hover:scale-110 focus:outline-none"
        >
          <Star
            className={`h-7 w-7 transition-colors ${
              star <= (hovered || value)
                ? "fill-[#e5c07b] text-[#e5c07b]"
                : "fill-neutral-200 text-neutral-300 dark:fill-neutral-700 dark:text-neutral-600"
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
        {value ? `${value}/5` : "Chọn sao"}
      </span>
    </div>
  );
}

export default function ProfileResidenceTab({
  contract,
  invoices = [],
  onContractTerminated,
}) {
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelledResult, setCancelledResult] = useState(null);

  useEffect(() => {
    const roomId = contract?.room?.id;
    if (!roomId) {
      setHasReviewed(false);
      return;
    }

    let cancelled = false;
    api
      .get("/review/me")
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : [];
        setHasReviewed(list.some((item) => item.roomId === roomId));
      })
      .catch(() => {
        if (!cancelled) setHasReviewed(false);
      });

    return () => {
      cancelled = true;
    };
  }, [contract?.room?.id]);

  const unpaidInvoices = invoices.filter(
    (invoice) => invoice.status !== "PAID",
  );

  const handleCancelled = (result) => {
    setCancelledResult(result);
    onContractTerminated?.();
  };

  const openReviewModal = () => {
    setRating(0);
    setComment("");
    setSubmitError(null);
    setSubmitted(false);
    setIsReviewOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!rating) {
      setSubmitError("Vui lòng chọn số sao đánh giá!");
      return;
    }
    if (!comment.trim()) {
      setSubmitError("Vui lòng nhập nội dung đánh giá!");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      await api.post("/review/", {
        rating,
        comment: comment.trim(),
        roomId: contract?.room?.id || null,
        houseId: contract?.house?.id || null,
      });
      setSubmitted(true);
      setHasReviewed(true);
      setTimeout(() => setIsReviewOpen(false), 1800);
    } catch (err) {
      setSubmitError(err?.message || "Gửi đánh giá thất bại, thử lại nhé!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-6 rounded-md border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-7 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="border-b border-neutral-100 pb-4 dark:border-neutral-800">
        <h3 className="text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
          Hợp đồng & Phòng đang thuê
        </h3>
        <p className="text-xs text-neutral-600 sm:text-sm dark:text-neutral-400">
          {contract
            ? contract.isMainTenant === false
              ? "Bạn là người ở ghép trong hợp đồng này — dùng chung hoá đơn với người thuê chính."
              : "Bạn là người thuê chính — chi tiết hợp đồng thuê phòng hiện tại."
            : cancelledResult
              ? cancelledResult.left
                ? "Bạn đã rời phòng. Thông tin hợp đồng cũ đã được lưu lại."
                : "Bạn đã trả phòng. Thông tin hợp đồng cũ đã được lưu lại."
              : "Bạn chưa được gán vào hợp đồng thuê nào."}
        </p>
      </div>

      {cancelledResult && (
        <div className="rounded-md border border-[#98c379]/30 bg-[#98c379]/10 px-4 py-3 text-xs leading-relaxed text-[#3f7a3f] dark:text-[#98c379]">
          <b>
            {cancelledResult.left
              ? `Bạn đã rời phòng ${cancelledResult.roomName} (${cancelledResult.houseName}).`
              : `Bạn đã hủy thuê phòng ${cancelledResult.roomName} (${cancelledResult.houseName}).`}
          </b>{" "}
          {cancelledResult.left
            ? "Chủ trọ và những người ở lại đã được thông báo."
            : "Chủ trọ đã được thông báo để quyết toán tiền cọc và công nợ."}
        </div>
      )}

      {contract ? (
        <>
          <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 sm:gap-5 sm:text-sm lg:grid-cols-3">
            <div className="space-y-2 rounded-md border border-neutral-100 bg-neutral-50 p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-800/50">
              <span className="block text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
                Phòng ở
              </span>
              <b className="block text-base font-bold text-neutral-900 sm:text-lg dark:text-white">
                {contract.room?.name || "—"}
              </b>
              <p className="text-xs text-neutral-600 dark:text-neutral-500">
                Loại phòng: {contract.room?.categoryName || "Tiêu chuẩn"}
              </p>
            </div>

            <div className="space-y-2 rounded-md border border-neutral-100 bg-neutral-50 p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-800/50">
              <span className="block text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
                Thời hạn thuê
              </span>
              <b className="block text-base font-bold text-neutral-900 sm:text-lg dark:text-white">
                {fmtDate(contract.startDate)} — {fmtDate(contract.endDate)}
              </b>
              <p
                className={`text-xs font-semibold ${
                  contract.isActive
                    ? "text-[#98c379]"
                    : "text-neutral-600 dark:text-neutral-500"
                }`}
              >
                {contract.isActive
                  ? "Hợp đồng đang có hiệu lực"
                  : "Hợp đồng đã kết thúc"}
              </p>
            </div>

            <div className="space-y-2 rounded-md border border-neutral-100 bg-neutral-50 p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-800/50">
              <span className="block text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
                Giá thuê & Tiền cọc
              </span>
              <b className="block text-base font-bold text-neutral-900 sm:text-lg dark:text-white">
                {fmtMoney(contract.room?.price)} / tháng
              </b>
              <p className="text-xs text-neutral-600 dark:text-neutral-500">
                Tiền cọc: {fmtMoney(contract.deposit)}
              </p>
            </div>

            <div className="space-y-2 rounded-md border border-neutral-100 bg-neutral-50 p-4 sm:p-5 dark:border-neutral-800 dark:bg-neutral-800/50">
              <span className="block text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
                Chủ trọ quản lý
              </span>
              <b className="block text-base font-bold text-neutral-900 sm:text-lg dark:text-white">
                {contract.house?.landlord?.name || "—"}
              </b>
              <p className="text-xs text-neutral-600 dark:text-neutral-500">
                Hotline: {contract.house?.landlord?.phone || "Chưa có"}
              </p>
            </div>

            <div className="rounded-md border border-neutral-100 bg-neutral-50 p-4 sm:col-span-2 sm:p-5 lg:col-span-2 dark:border-neutral-800 dark:bg-neutral-800/50">
              <span className="mb-1 block text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
                Địa chỉ nhà trọ
              </span>
              <p className="text-sm text-neutral-800 sm:text-base dark:text-neutral-200">
                <b>{contract.house?.name}</b> — {contract.house?.address}
              </p>
            </div>

            {Array.isArray(contract.members) && contract.members.length > 0 && (
              <div className="rounded-md border border-neutral-100 bg-neutral-50 p-4 sm:col-span-2 sm:p-5 lg:col-span-3 dark:border-neutral-800 dark:bg-neutral-800/50">
                <span className="mb-2 block text-[11px] font-semibold uppercase text-neutral-600 dark:text-neutral-500">
                  Thành viên trong hợp đồng ({contract.members.length})
                </span>
                <div className="flex flex-wrap gap-2">
                  {contract.members.map((member) => (
                    <span
                      key={member.id}
                      className="inline-flex items-center gap-2 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                    >
                      {member.name}
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          member.isMainTenant
                            ? "bg-[#61afef]/15 text-[#3b82c4] dark:text-[#61afef]"
                            : "bg-[#e5c07b]/15 text-[#9a7500] dark:text-[#e5c07b]"
                        }`}
                      >
                        {member.isMainTenant ? "Người thuê chính" : "Ở ghép"}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Nút Hủy phòng & Đánh giá ── */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsCancelOpen(true)}
              className="inline-flex items-center gap-2 rounded-md border border-[#e06c75]/40 bg-[#e06c75]/10 px-4 py-2 text-xs font-semibold text-[#e06c75] shadow-xs transition hover:bg-[#e06c75]/20 active:scale-[0.98]"
            >
              <LogOut className="h-4 w-4" />
              {contract?.isMainTenant === false ? "Rời phòng" : "Hủy thuê phòng"}
            </button>
            <button
              type="button"
              onClick={openReviewModal}
              disabled={hasReviewed}
              className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold shadow-xs transition active:scale-[0.98] ${
                hasReviewed
                  ? "cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400 dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-500"
                  : "border-[#e5c07b]/40 bg-[#e5c07b]/10 text-[#b8860b] hover:bg-[#e5c07b]/20 dark:border-[#e5c07b]/30 dark:text-[#e5c07b]"
              }`}
            >
              <MessageSquarePlus className="h-4 w-4" />
              {hasReviewed ? "Đã đánh giá" : "Đánh giá phòng trọ"}
            </button>
          </div>
        </>
      ) : (
        <div className="p-8 text-center text-xs text-neutral-600 dark:text-neutral-500 sm:text-sm">
          Bạn chưa có hợp đồng thuê phòng nào đang hoạt động.
        </div>
      )}

      {/* ── Modal Đánh giá ── */}
      <Modal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        title="Đánh giá phòng trọ"
        description={`Chia sẻ trải nghiệm của bạn về ${contract?.room?.name || "phòng"} tại ${contract?.house?.name || "nhà trọ"}`}
        maxWidth="max-w-lg"
        footer={
          !submitted && (
            <>
              <button
                type="button"
                onClick={() => setIsReviewOpen(false)}
                className="rounded-md px-4 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                form="review-form"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {submitting ? "Đang gửi..." : "Gửi đánh giá"}
              </button>
            </>
          )
        }
      >
        {submitted ? (
          /* ── Trạng thái thành công ── */
          <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#98c379]/15">
              <Check className="h-7 w-7 text-[#98c379]" />
            </div>
            <p className="text-base font-bold text-neutral-900 dark:text-white">
              Cảm ơn bạn đã đánh giá!
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Đánh giá của bạn đã được ghi nhận thành công.
            </p>
          </div>
        ) : (
          <form
            id="review-form"
            onSubmit={handleSubmitReview}
            className="space-y-5"
          >
            {/* Lỗi */}
            {submitError && (
              <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-3 py-2 text-xs font-semibold text-[#e06c75]">
                {submitError}
              </div>
            )}

            {/* Chọn sao */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Mức độ hài lòng <span className="text-[#e06c75]">*</span>
              </label>
              <StarRating value={rating} onChange={setRating} />
              <p className="text-[11px] text-neutral-500 dark:text-neutral-500">
                {rating === 1 && "Rất tệ — Rất không hài lòng"}
                {rating === 2 && "Tệ — Không hài lòng"}
                {rating === 3 && "Bình thường — Tạm được"}
                {rating === 4 && "Tốt — Hài lòng"}
                {rating === 5 && "Xuất sắc — Rất hài lòng! ⭐"}
              </p>
            </div>

            {/* Nội dung */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Nội dung đánh giá <span className="text-[#e06c75]">*</span>
              </label>
              <textarea
                rows={4}
                placeholder="Chia sẻ trải nghiệm thực tế của bạn: vệ sinh, an ninh, chủ trọ, tiện nghi..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={500}
                className="w-full resize-none rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-[#61afef] focus:ring-2 focus:ring-[#61afef]/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500"
              />
              <p className="text-right text-[11px] text-neutral-400 dark:text-neutral-600">
                {comment.length}/500
              </p>
            </div>

            {/* Info room */}
            <div className="rounded-md border border-neutral-100 bg-neutral-50 px-3.5 py-3 text-xs text-neutral-600 dark:border-neutral-800 dark:bg-neutral-800/60 dark:text-neutral-400">
              <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                Đánh giá cho:{" "}
              </span>
              {contract?.room?.name} — {contract?.house?.name}
            </div>
          </form>
        )}
      </Modal>

      <TenantCancelRoomModal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        contract={contract}
        unpaidInvoices={unpaidInvoices}
        onCancelled={handleCancelled}
      />
    </div>
  );
}
