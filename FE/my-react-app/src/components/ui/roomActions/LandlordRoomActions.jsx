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
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.98] shadow-sm transition cursor-pointer"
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
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 transition cursor-pointer"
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
          <Check className="w-4 h-4 text-emerald-600" />
        ) : (
          <Share2 className="w-4 h-4" />
        )}
        <span>{copiedLink ? "Đã chép link!" : "Chia sẻ bài"}</span>
      </button>
    </>
  );
}
