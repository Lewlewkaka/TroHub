import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin } from "lucide-react";
import RoomActionButtons from "./RoomActionButtons";

export default function RoomDetailHeader({
  user,
  room,
  onScrollToBooking,
  onStatusChange,
  onRoomUpdated,
}) {
  const navigate = useNavigate();

  const currentUser = (() => {
    if (user) return user;
    try {
      const saved = localStorage.getItem("trohub_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })();

  const isLandlord = currentUser?.role === "LANDLORD";
  const backPath = isLandlord ? "/rooms" : "/rooms-public";
  const backLabel = isLandlord ? "Quản lý phòng" : "Tìm phòng trọ";

  const status = String(room?.status || "").toUpperCase();
  const isFrozen = status.includes("FROZEN");

  const getBadgeStyle = () => {
    if (isFrozen) {
      return "bg-[#e06c75]/10 text-[#e06c75] border-[#e06c75]/30";
    }
    if (status === "RENTED") {
      return "bg-[#e06c75]/10 text-[#e06c75] border-[#e06c75]/30";
    }
    if (status === "MAINTENANCE") {
      return "bg-[#e5c07b]/10 text-[#e5c07b] border-[#e5c07b]/30";
    }
    return "bg-[#98c379]/10 text-[#98c379] border-[#98c379]/30";
  };

  const getBadgeText = () => {
    if (status === "EMPTY") return "CÓ THỂ DỌN VÀO NGAY";
    if (status === "RENTED") return "ĐÃ CHO THUÊ";
    if (status === "MAINTENANCE") return "ĐANG BẢO TRÌ";
    if (status === "EMPTY_FROZEN") return "TẠM ĐÓNG · TRỐNG";
    if (status === "RENTED_FROZEN") return "TẠM ĐÓNG · ĐANG THUÊ";
    if (status === "MAINTENANCE_FROZEN") return "TẠM ĐÓNG · BẢO TRÌ";
    if (status === "FROZEN") return "ĐÃ ĐÓNG";
    return room?.statusBadge || "CÓ THỂ DỌN VÀO NGAY";
  };

  return (
    <div className="space-y-4">
      
      <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 pt-1">
        <button
          type="button"
          onClick={() => navigate(backPath)}
          className="inline-flex items-center gap-1.5 font-semibold text-neutral-900 hover:text-neutral-700 dark:text-neutral-100 dark:hover:text-neutral-300 transition-colors group cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>{backLabel}</span>
        </button>
        <span>/</span>
        <span className="truncate max-w-[150px] sm:max-w-xs">
          {room?.house?.name}
        </span>
        <span>/</span>
        <span className="font-semibold text-neutral-800 dark:text-neutral-200">
          {room?.name}
        </span>
      </div>

      
      <div className="space-y-3">
        
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold tracking-wide border ${getBadgeStyle()}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {getBadgeText()}
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
            {room?.name}
          </h1>
          {room?.subtitle && (
            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 mt-1 font-normal">
              {room.subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
          <MapPin className="w-4 h-4 text-[#e5c07b] shrink-0" />
          <span>{room?.house?.address}</span>
        </div>

        
        <RoomActionButtons
          user={currentUser}
          room={room}
          onScrollToBooking={onScrollToBooking}
          onStatusChange={onStatusChange}
          onRoomUpdated={onRoomUpdated}
        />
      </div>
    </div>
  );
}
