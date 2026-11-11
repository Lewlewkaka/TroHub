import React from "react";
import { Building2, MapPin } from "lucide-react";
import Badge from "../Badge";

export default function HouseCardHeader({ name, address, roomCount = 0 }) {
  const noRooms = roomCount === 0;

  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <Building2
          className="mt-0.5 h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300"
          strokeWidth={1.6}
        />
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold text-gray-900 dark:text-white">
            {name}
          </h3>
          <p className="mt-0.5 flex items-start gap-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-2">{address}</span>
          </p>
        </div>
      </div>
      <Badge variant={noRooms ? "neutral" : "success"} size="xs" dot>
        {noRooms ? "Chưa có phòng" : "Hoạt động"}
      </Badge>
    </div>
  );
}
