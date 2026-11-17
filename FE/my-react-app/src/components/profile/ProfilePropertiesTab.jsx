import React from "react";
import { Link } from "react-router-dom";
import { Home, MapPin } from "lucide-react";

export default function ProfilePropertiesTab({ houses }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-neutral-950 sm:text-lg dark:text-white">
            Danh sách chi nhánh dãy trọ ({houses.length})
          </h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-500">
            Toàn bộ các cơ sở nhà trọ đang quản lý trên hệ thống
          </p>
        </div>
        <Link
          to="/rooms"
          className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-neutral-800 sm:text-sm"
        >
          <Home className="h-4 w-4" /> Đi đến Quản lý phòng
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {houses.length === 0 ? (
          <div className="col-span-full rounded-md border border-neutral-200/80 bg-white p-8 text-center text-xs text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
            Chưa có dãy trọ nào.
          </div>
        ) : (
          houses.map((prop) => (
            <div
              key={prop.id}
              className="flex flex-col overflow-hidden rounded-md border border-neutral-200/80 bg-white shadow-xs transition hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700"
            >
              <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                <div>
                  <h4 className="line-clamp-1 text-sm font-bold text-neutral-950 sm:text-base dark:text-white">
                    {prop.name}
                  </h4>
                  <p className="mt-1 flex items-start gap-1 text-xs text-neutral-600 line-clamp-2 dark:text-neutral-400">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-600 dark:text-neutral-400" />{" "}
                    {prop.address}
                  </p>
                </div>
                <div className="space-y-2 border-t border-neutral-100 pt-2 dark:border-neutral-800">
                  <div className="flex justify-between text-xs">
                    <span className="text-neutral-600 dark:text-neutral-500">Số lượng phòng:</span>
                    <span className="font-bold text-neutral-900 dark:text-white">
                      {prop.roomCount || 0} phòng
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
