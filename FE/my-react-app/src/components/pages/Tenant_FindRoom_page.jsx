import React, { useState, useEffect } from "react";
import api from "../util/api";
import { useNavigate } from "react-router-dom";
import { Filter, Loader2 } from "lucide-react";
import SaleRoomCard from "../ui/SaleRoomCard";
import SearchBar from "../ui/SearchBar";

export default function TenantFindRoomPage() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // ─── FETCH DATA (ĐÃ TỐI GIẢN) ────────────────────────────
  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);
      try {
        // 👇 Chỉ 1 dòng này thôi, api.js tự lo token, lỗi HTTP, parse JSON
        const data = await api.get("/api/rooms/listings");

        const mappedData = data.map((item) => {
          // Format ngày tháng: yyyy-mm-dd -> dd/mm/yyyy
          const dateObj = item.createdAt
            ? new Date(item.createdAt)
            : new Date();
          const formattedDate = dateObj.toLocaleDateString("vi-VN");

          return {
            id: item.id,
            title: item.name
              ? `Phòng ${item.name} - Cao cấp, full nội thất`
              : "Phòng trọ",
            house_name: "Nhà trọ", // BE chưa trả house_name
            room_number: item.name,
            price: item.price,
            area: item.area,
            max_renters: item.capacity,
            current_renters: 0,
            status: "available",
            address: item.house?.address || "Đang cập nhật",
            landlordName: item.landlord?.name || "Chủ trọ",
            landlordAvatar:
              item.landlord?.avatar ||
              "https://ui-avatars.com/api/?name=Chu+Tro&background=random",
            postedTime: formattedDate,
            images: item.images || [],
          };
        });

        setRooms(mappedData);
      } catch (err) {
        console.error("Lỗi load listings:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  // ─── FILTER ──────────────────────────────────────────────
  const filteredRooms = rooms.filter((room) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      room.room_number?.toLowerCase().includes(term) ||
      room.title?.toLowerCase().includes(term) ||
      room.address?.toLowerCase().includes(term);
    const matchesStatus =
      statusFilter === "all" || room.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // ─── RENDER ──────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
            Tìm phòng trọ
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Tìm kiếm phòng trọ phù hợp cho nhu cầu của bạn
          </p>
        </div>
      </div>

      {/* SEARCH & FILTER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-2xl bg-white dark:bg-neutral-900 p-4 border border-neutral-100 dark:border-neutral-800 shadow-sm">
        <SearchBar
          placeholder="Tìm theo số phòng, tiêu đề hoặc địa chỉ..."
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
            <option value="available">Còn trống</option>
          </select>
        </div>
      </div>

      {/* LIST */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-20">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
          <p className="text-sm text-neutral-500">Đang tìm phòng trống...</p>
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-sm text-rose-500 font-medium mb-2">
            Lỗi tải dữ liệu: {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="text-xs text-blue-500 underline"
          >
            Thử lại
          </button>
        </div>
      ) : filteredRooms.length > 0 ? (
        <div className="flex flex-col gap-4">
          {filteredRooms.map((room) => (
            <div key={room.id} onClick={() => navigate(`/rooms/${room.id}`)}>
              <SaleRoomCard
                room={room}
                actionButton={
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/rooms/${room.id}`);
                    }}
                    className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition cursor-pointer"
                  >
                    Xem chi tiết ➔
                  </button>
                }
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-neutral-500 dark:text-neutral-400">
          Không tìm thấy phòng trọ phù hợp.
        </div>
      )}
    </div>
  );
}
