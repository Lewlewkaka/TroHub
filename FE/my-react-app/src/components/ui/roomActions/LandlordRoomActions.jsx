import React from "react";
import { useNavigate } from "react-router-dom";
import { Edit3, FileText, RotateCcw, Share2, Check } from "lucide-react";
import useRoomShare from "./useRoomShare";

export default function LandlordRoomActions({
  room,
  currentStatus,
  onCycleStatus,
}) {
  const navigate = useNavigate();
  const { copiedLink, handleShare } = useRoomShare();

  return (
    <>
      <button
        type="button"
        onClick={() => alert(`Chỉnh sửa thông tin phòng ${room?.name || ""}`)}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 active:scale-[0.98] shadow-sm transition dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
      >
        <Edit3 className="w-4 h-4" />
        <span>Sửa phòng</span>
      </button>

      <button
        type="button"
        onClick={onCycleStatus}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-neutral-700 transition cursor-pointer"
        title="Nhấp để đổi trạng thái"
      >
        <RotateCcw className="w-4 h-4 text-[#e5c07b]" />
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
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-[#98c379]/30 dark:border-[#98c379]/25 bg-[#98c379]/10 text-[#98c379] hover:bg-[#98c379]/20 transition cursor-pointer"
      >
        <FileText className="w-4 h-4" />
        <span>Lập hợp đồng</span>
      </button>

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
    </>
  );
}
