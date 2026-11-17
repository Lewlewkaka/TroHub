import React from "react";
import { MapPin, Maximize2, BedDouble, Heart, User, Tag } from "lucide-react";
import ImageGrid from "./Image_Layout";

export default function SaleRoomCard({ room, actionButton }) {
  return (
    <div className="group flex flex-col sm:flex-row gap-4 p-3 bg-white dark:bg-neutral-900 rounded-md border border-gray-100 dark:border-neutral-800 shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300 cursor-pointer">
      
      
      
      <ImageGrid
        images={room.images}
        className="w-full sm:w-[320px] h-[220px] shrink-0"
      />

      
      
      
      <div className="flex flex-col justify-between flex-1 py-1">
        <div>
          
          {room.category && (
            <span className="mb-1.5 inline-flex items-center gap-1 rounded bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
              <Tag className="h-3 w-3" />
              {room.category}
            </span>
          )}

          <h3 className="text-base font-bold text-gray-900 dark:text-white line-clamp-2 leading-tight transition-colors">
            {room.title ||
              `Cho thuê phòng ${room.room_number} - ${room.house_name}`}
          </h3>

          
          <div className="flex items-center gap-3 mt-2.5 text-xs text-gray-600 dark:text-neutral-400 font-medium">
            <span className="flex items-center gap-1">
              <Maximize2 className="w-3.5 h-3.5" /> {room.area || 20} m²
            </span>
            <span className="w-1 h-1 rounded-full bg-gray-300"></span>
            <span className="flex items-center gap-1">
              <BedDouble className="w-3.5 h-3.5" />{" "}
              {room.capacity || room.max_renters || 2} người
            </span>
          </div>

          
          <div className="mt-3">
            <span className="text-lg font-bold text-[#e06c75]">
              {room.price?.toLocaleString("vi-VN")} đ/tháng
            </span>
          </div>

          
          <div className="flex items-start gap-1 mt-2 text-xs text-gray-600 dark:text-neutral-400">
            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span className="line-clamp-1">
              {room.address || room.house_name}
            </span>
          </div>
        </div>

        
        
        
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50 dark:border-neutral-800">
          
          <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-neutral-400">
            <div className="w-6 h-6 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center shrink-0">
              {room.landlordAvatar ? (
                <img
                  src={room.landlordAvatar}
                  alt="avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-gray-600 dark:text-gray-500" />
              )}
            </div>
            <span className="font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[150px]">
              {room.landlordName || "Chủ trọ"}
            </span>
            <span className="text-gray-600 dark:text-gray-400 hidden sm:inline">
              • {room.postedTime || "Hôm nay"}
            </span>
          </div>

          
          <div className="flex items-center gap-2">
            {actionButton ? (
              actionButton
            ) : (
              <button className="p-1.5 text-gray-600 dark:text-gray-400 hover:text-[#e06c75]/80 transition-colors">
                <Heart className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
