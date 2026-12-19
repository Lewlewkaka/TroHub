import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Edit3,
  Eye,
  EyeOff,
  FileText,
  RotateCcw,
  Share2,
  Check,
  Loader2,
} from "lucide-react";
import useRoomShare from "./useRoomShare";
import Modal from "../Modal";
import api from "../../util/api";

const STATUS_ACTIONS = {
  empty: { next: "MAINTENANCE", nextLocal: "maintenance", label: "Còn trống" },
  maintenance: { next: "EMPTY", nextLocal: "empty", label: "Bảo trì" },
};

const STATUS_LABELS = {
  empty: "Còn trống",
  rented: "Đã cho thuê",
  maintenance: "Bảo trì",
  empty_frozen: "Tạm đóng · trống",
  rented_frozen: "Tạm đóng · đang thuê",
  maintenance_frozen: "Tạm đóng · bảo trì",
  frozen: "Đã đóng",
};

export default function LandlordRoomActions({
  room,
  currentStatus,
  onCycleStatus,
  onRoomUpdated,
}) {
  const navigate = useNavigate();
  const { copiedLink, handleShare } = useRoomShare();

  // ── Edit modal state ──────────────────────────────────────
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  // ── Status update state ───────────────────────────────────
  const [statusUpdating, setStatusUpdating] = useState(false);

  // ── Listing update state ──────────────────────────────────
  const [listingUpdating, setListingUpdating] = useState(false);

  const openEditModal = () => {
    setFormData({
      name: room?.subtitle || "",
      price: room?.basePrice || "",
      deposit: room?.depositValue ?? "",
      area: room?.areaValue ?? "",
      houseId: room?.houseId || "",
    });
    setFormError(null);
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      setFormError("Vui lòng nhập tên phòng!");
      return;
    }
    if (!formData.price || Number(formData.price) < 0) {
      setFormError("Vui lòng nhập giá thuê hợp lệ!");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const body = {
        name: formData.name.trim(),
        price: Number(formData.price),
        deposit: Number(formData.deposit) || 0,
        area: formData.area ? Number(formData.area) : null,
        houseId: formData.houseId,
      };
      const updated = await api.put(`/api/rooms/${room?.id}`, body);
      setIsEditOpen(false);
      if (onRoomUpdated) onRoomUpdated(updated);
    } catch (err) {
      setFormError(err?.message || "Không cập nhật được phòng");
    } finally {
      setSaving(false);
    }
  };

  const normalizedStatus = String(currentStatus || room?.status || "empty").toLowerCase();
  const statusAction = STATUS_ACTIONS[normalizedStatus];
  const statusLabel = STATUS_LABELS[normalizedStatus] || "Không xác định";
  const canCreateContract = normalizedStatus === "empty";
  const statusDisabledReason = statusAction
    ? ""
    : normalizedStatus.startsWith("rented")
      ? "Phòng đang có hợp đồng thuê, trạng thái cập nhật theo hợp đồng"
      : normalizedStatus.includes("frozen") || normalizedStatus === "frozen"
        ? "Phòng đang tạm đóng do gói dịch vụ"
        : "Không thể đổi trạng thái phòng này";

  const handleCycleStatus = async () => {
    if (!statusAction || statusUpdating) return;
    setStatusUpdating(true);
    try {
      await api.patch(`/api/rooms/${room?.id}/status`, { status: statusAction.next });
      onCycleStatus(statusAction.nextLocal); // cập nhật local state theo trạng thái mới
    } catch (err) {
      alert(err?.message || "Đổi trạng thái thất bại");
      console.error("Đổi trạng thái thất bại:", err?.message);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleToggleListing = async () => {
    if (normalizedStatus !== "empty" || listingUpdating) return;
    setListingUpdating(true);
    try {
      const next = !(room?.isListing ?? true);
      await api.patch(`/api/rooms/${room?.id}/listing`, {
        isListing: next,
      });
      if (onRoomUpdated) onRoomUpdated({ isListing: next });
    } catch (err) {
      alert(err?.message || "Không đổi được trạng thái đăng tin");
    } finally {
      setListingUpdating(false);
    }
  };

  return (
    <>
      {/* ── Nút Sửa phòng ── */}
      <button
        type="button"
        onClick={openEditModal}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 active:scale-[0.98] shadow-sm transition dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
      >
        <Edit3 className="w-4 h-4" />
        <span>Sửa phòng</span>
      </button>

      {/* ── Nút Đăng tin / Bỏ đăng tin ── */}
      <button
        type="button"
        onClick={handleToggleListing}
        disabled={listingUpdating || normalizedStatus !== "empty"}
        title={
          normalizedStatus !== "empty"
            ? "Chỉ đăng tin khi phòng đang trống"
            : "Bật/tắt đăng tin phòng"
        }
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-neutral-700 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {listingUpdating ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : room?.isListing === false ? (
          <>
            <Eye className="w-4 h-4 text-[#61afef]" />
            <span>Đăng tin</span>
          </>
        ) : (
          <>
            <EyeOff className="w-4 h-4 text-[#e06c75]" />
            <span>Bỏ đăng tin</span>
          </>
        )}
      </button>

      {/* ── Nút Trạng thái ── */}
      <button
        type="button"
        onClick={handleCycleStatus}
        disabled={!statusAction || statusUpdating}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-neutral-700 transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        title={statusAction ? "Nhấp để đổi trạng thái" : statusDisabledReason}
      >
        {statusUpdating ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <RotateCcw className="w-4 h-4 text-[#e5c07b]" />
        )}
        <span>
          Trạng thái:{" "}
          <b className="font-semibold text-gray-900 dark:text-white">
            {statusLabel}
          </b>
        </span>
      </button>

      {/* ── Nút Lập hợp đồng ── */}
      <button
        type="button"
        onClick={() => canCreateContract && navigate("/contracts")}
        disabled={!canCreateContract}
        title={
          canCreateContract
            ? "Lập hợp đồng cho phòng đang trống"
            : "Chỉ lập hợp đồng cho phòng đang trống"
        }
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-[#98c379]/30 dark:border-[#98c379]/25 bg-[#98c379]/10 text-[#98c379] hover:bg-[#98c379]/20 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        <FileText className="w-4 h-4" />
        <span>Lập hợp đồng</span>
      </button>

      {/* ── Nút Chia sẻ ── */}
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer"
      >
        {copiedLink ? (
          <Check className="w-4 h-4 text-[#98c379]" />
        ) : (
          <Share2 className="w-4 h-4" />
        )}
        <span>{copiedLink ? "Đã chép link!" : "Chia sẻ bài"}</span>
      </button>

      {/* ── Modal Sửa phòng ── */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Sửa thông tin phòng"
        description="Cập nhật thông tin chi tiết cho phòng"
        maxWidth="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="rounded-md px-4 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="edit-room-form"
              disabled={saving}
              className="rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
            >
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </>
        }
      >
        <form id="edit-room-form" onSubmit={handleEditSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-3 py-2 text-xs font-semibold text-[#e06c75]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Tên phòng <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="VD: P.101"
                value={formData.name || ""}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Giá thuê (VNĐ) <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                placeholder="VD: 3000000"
                value={formData.price || ""}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Tiền cọc (VNĐ)
              </label>
              <input
                type="number"
                min="0"
                placeholder="VD: 3000000"
                value={formData.deposit || ""}
                onChange={(e) => setFormData({ ...formData, deposit: e.target.value })}
                className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Diện tích (m²)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                placeholder="VD: 25"
                value={formData.area || ""}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
              />
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
