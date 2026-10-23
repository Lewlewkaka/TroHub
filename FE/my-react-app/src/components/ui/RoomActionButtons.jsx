import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  Bookmark,
  Share2,
  PhoneCall,
  MessageCircle,
  Check,
  Edit3,
  FileText,
  RotateCcw,
  ShieldCheck,
  EyeOff,
  UserCheck,
} from "lucide-react";

/**
 * RoomActionButtons: Nhóm nút hành động thông minh theo vai trò người dùng (Role-based)
 * - Khách / Tenant: Đặt lịch xem, Lưu tin, Chia sẻ, Gọi tư vấn, Nhắn Zalo
 * - Landlord: Sửa phòng, Đổi trạng thái phòng, Tạo hợp đồng, Chia sẻ
 * - Super Admin: Duyệt tin đăng, Khóa phòng, Xem thông tin chủ trọ
 */
export default function RoomActionButtons({
  user: propUser,
  room,
  onScrollToBooking,
  onStatusChange,
}) {
  const navigate = useNavigate();

  // Đọc user từ prop hoặc localStorage
  const currentUser = (() => {
    if (propUser) return propUser;
    try {
      const saved = localStorage.getItem("trohub_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })();

  const role = currentUser?.role || "GUEST"; // GUEST, TENANT, LANDLORD, SUPER_ADMIN

  const [isSaved, setIsSaved] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(room?.status || "available");

  // Xử lý chia sẻ link
  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      } else {
        alert("Đã sao chép liên kết phòng!");
      }
    } catch {
      alert("Đã sao chép liên kết phòng!");
    }
  };

  // Đổi trạng thái phòng (Dành cho Landlord)
  const handleCycleStatus = () => {
    const nextStatus =
      currentStatus === "available"
        ? "occupied"
        : currentStatus === "occupied"
        ? "maintenance"
        : "available";
    setCurrentStatus(nextStatus);
    if (onStatusChange) onStatusChange(nextStatus);
  };

  const supportPhone = room?.supportPhone || "0355430074";

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-2">
      {/* ======================================================== */}
      {/* 1. DÀNH CHO LANDLORD (CHỦ TRỌ)                           */}
      {/* ======================================================== */}
      {role === "LANDLORD" && (
        <>
          <button
            type="button"
            onClick={() => alert(`Chỉnh sửa thông tin phòng ${room?.name || ""}`)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.98] shadow-sm transition cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            <span>Sửa phòng</span>
          </button>

          <button
            type="button"
            onClick={handleCycleStatus}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer"
            title="Nhấp để đổi trạng thái"
          >
            <RotateCcw className="w-4 h-4 text-amber-500" />
            <span>
              Trạng thái:{" "}
              <b className="font-semibold text-gray-900 dark:text-white">
                {currentStatus === "available"
                  ? "Còn trống"
                  : currentStatus === "occupied"
                  ? "Đã cho thuê"
                  : "Bảo trì"}
              </b>
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/contracts")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 transition cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Lập hợp đồng</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer"
          >
            {copiedLink ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            <span>{copiedLink ? "Đã chép link!" : "Chia sẻ bài"}</span>
          </button>
        </>
      )}

      {/* ======================================================== */}
      {/* 2. DÀNH CHO SUPER_ADMIN (QUẢN TRỊ VIÊN)                   */}
      {/* ======================================================== */}
      {role === "SUPER_ADMIN" && (
        <>
          <button
            type="button"
            onClick={() => alert("Tin đăng phòng đã được phê duyệt hợp lệ!")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Duyệt tin</span>
          </button>

          <button
            type="button"
            onClick={() => alert("Đã tạm khóa / ẩn bài đăng này khỏi hệ thống tìm kiếm.")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 hover:bg-rose-100 transition cursor-pointer"
          >
            <EyeOff className="w-4 h-4" />
            <span>Ẩn bài đăng</span>
          </button>

          <button
            type="button"
            onClick={() => alert(`Chủ trọ: ${room?.house?.name || "Nguyễn Văn A"} - SĐT: ${supportPhone}`)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer"
          >
            <UserCheck className="w-4 h-4 text-blue-500" />
            <span>Xem chủ nhà</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
            <span>{copiedLink ? "Đã chép link!" : "Chia sẻ"}</span>
          </button>
        </>
      )}

      {/* ======================================================== */}
      {/* 3. DÀNH CHO TENANT (NGƯỜI THUÊ) & GUEST (KHÁCH VÃNG LAI)  */}
      {/* ======================================================== */}
      {role !== "LANDLORD" && role !== "SUPER_ADMIN" && (
        <>
          {/* Nút đặt lịch xem phòng */}
          <button
            type="button"
            onClick={onScrollToBooking}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 active:scale-[0.98] shadow-md shadow-amber-600/20 transition cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Đặt lịch xem</span>
          </button>

          {/* Nút lưu phòng */}
          <button
            type="button"
            onClick={() => setIsSaved(!isSaved)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition cursor-pointer ${
              isSaved
                ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900"
                : "bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-neutral-700 hover:bg-gray-50 dark:hover:bg-neutral-700"
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? "fill-rose-500 text-rose-500" : ""}`} />
            <span>{isSaved ? "Đã lưu" : "Lưu phòng"}</span>
          </button>

          {/* Nút chia sẻ */}
          <button
            type="button"
            onClick={handleShare}
            className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
            <span>{copiedLink ? "Đã chép link!" : "Chia sẻ"}</span>
          </button>

          {/* Nút gọi tư vấn */}
          <a
            href={`tel:${supportPhone}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-neutral-700 transition"
          >
            <PhoneCall className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Gọi tư vấn</span>
          </a>

          {/* Nút nhắn Zalo */}
          <a
            href={`https://zalo.me/${supportPhone}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Nhắn Zalo</span>
          </a>
        </>
      )}
    </div>
  );
}
