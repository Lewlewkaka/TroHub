import React from "react";
import { HelpCircle } from "lucide-react";
import { AMENITY_ICONS } from "../icon/Icon_lib";

// Mock data test nhanh khi chưa fetch API
const MOCK_AMENITIES = [
  { id: "1", name: "Điều hoà", iconName: "wind" },
  { id: "2", name: "Nóng lạnh", iconName: "flame" },
  { id: "3", name: "Giường", iconName: "bed-double" },
  { id: "4", name: "Tủ quần áo", iconName: "shirt" },
  { id: "5", name: "Kệ bếp", iconName: "grid" },
  { id: "6", name: "Vệ sinh khép kín", iconName: "bath" },
  { id: "7", name: "Wifi", iconName: "wifi" },
  { id: "8", name: "Đệm", iconName: "bed" },
  { id: "9", name: "Máy giặt chung", iconName: "washing" },
  { id: "10", name: "Tủ bếp", iconName: "box" },
  { id: "11", name: "Ghế sofa", iconName: "sofa" },
  { id: "12", name: "Hút mùi", iconName: "fan" },
];

export default function RoomAmenities({ amenities = MOCK_AMENITIES }) {
  if (!amenities || amenities.length === 0) return null;

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
        Tiện nghi hiện có
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
        {amenities.map((item) => {
          const IconComponent = AMENITY_ICONS[item.iconName] || HelpCircle;

          return (
            <div key={item.id || item.name} className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 cursor-pointer">
                <IconComponent className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {item.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}