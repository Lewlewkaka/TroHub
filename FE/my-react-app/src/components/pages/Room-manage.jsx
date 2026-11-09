import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Filter, Loader2 } from "lucide-react";
import RoomCard from "../ui/Room-card";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";
import api from "../util/api";

export default function RoomsPage() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get("/api/rooms/landlord_get_room");
        const data = Array.isArray(res) ? res : res?.data || res?.rooms || [];
        setRooms(data);
      } catch (err) {
        console.error("Lỗi tải danh sách phòng:", err);
        setError(err?.message || "Không tải được danh sách phòng");
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  const filteredRooms = rooms.filter((room) => {
    const name = (room.name ?? room.room_number ?? "").toLowerCase();
    const houseName = (room.houseName ?? room.house_name ?? "").toLowerCase();
    const q = searchTerm.toLowerCase();

    const matchesSearch = name.includes(q) || houseName.includes(q);
    const matchesStatus =
      statusFilter === "all" || room.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
            Quản lý phòng
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Danh sách tất cả các phòng thuộc hệ thống nhà trọ
          </p>
        </div>
        <AddButton type="phòng" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-2xl bg-white dark:bg-neutral-900 p-4 border border-neutral-100 dark:border-neutral-800 shadow-sm">
        <SearchBar
          placeholder="Tìm theo số phòng hoặc tên nhà..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-neutral-400 dark:text-neutral-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800 px-3 py-2 text-sm text-neutral-700 dark:text-neutral-200 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-900 transition cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="EMPTY">Còn trống</option>
            <option value="RENTED">Đã cho thuê</option>
            <option value="MAINTENANCE">Đang bảo trì</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12 text-neutral-500">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Đang tải...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && filteredRooms.length === 0 && (
        <div className="rounded-xl bg-neutral-50 dark:bg-neutral-800/50 p-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
          Không có phòng nào{statusFilter !== "all" ? " ở trạng thái này" : ""}.
        </div>
      )}

      {!loading && !error && filteredRooms.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredRooms.map((room) => (
            <RoomCard
              key={room.id}
              room={{
                ...room,
                room_number: room.name ?? room.room_number,
                house_name: room.houseName ?? room.house_name,
              }}
              actionButton={
                <button
                  type="button"
                  onClick={() => navigate(`/rooms/${room.id}`)}
                  className="inline-block text-xs font-semibold text-blue-600 transition hover:scale-105 dark:text-blue-400 cursor-pointer"
                >
                  Chi tiết ➔
                </button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
