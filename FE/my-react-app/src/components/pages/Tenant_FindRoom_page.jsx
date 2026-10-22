import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Filter } from "lucide-react";
import RoomCard from "../ui/Room-card";
import SearchBar from "../ui/SearchBar";

const MOCK_ROOMS = [
  {
    id: 1,
    house_name: "Nhà trọ Ninh Kiều 1",
    room_number: "P.101",
    price: 2500000,
    max_renters: 2,
    current_renters: 2,
    status: "occupied",
  },
  {
    id: 2,
    house_name: "Nhà trọ Ninh Kiều 1",
    room_number: "P.102",
    price: 2500000,
    max_renters: 2,
    current_renters: 0,
    status: "available",
  },
  {
    id: 3,
    house_name: "Nhà trọ Ninh Kiều 1",
    room_number: "P.103",
    price: 2400000,
    max_renters: 2,
    current_renters: 1,
    status: "occupied",
  },
  {
    id: 4,
    house_name: "Nhà trọ Ninh Kiều 1",
    room_number: "P.201",
    price: 2800000,
    max_renters: 3,
    current_renters: 3,
    status: "occupied",
  },
  {
    id: 5,
    house_name: "Nhà trọ Ninh Kiều 1",
    room_number: "P.202",
    price: 2800000,
    max_renters: 3,
    current_renters: 0,
    status: "available",
  },
  {
    id: 6,
    house_name: "Nhà trọ Ninh Kiều 1",
    room_number: "P.203",
    price: 2700000,
    max_renters: 2,
    current_renters: 0,
    status: "maintenance",
  },
  {
    id: 7,
    house_name: "Nhà trọ Ninh Kiều 1",
    room_number: "P.301",
    price: 3000000,
    max_renters: 4,
    current_renters: 4,
    status: "occupied",
  },
  {
    id: 8,
    house_name: "Nhà trọ Ninh Kiều 2",
    room_number: "P.101",
    price: 2200000,
    max_renters: 2,
    current_renters: 0,
    status: "available",
  },
  {
    id: 9,
    house_name: "Nhà trọ Ninh Kiều 2",
    room_number: "P.102",
    price: 2200000,
    max_renters: 2,
    current_renters: 2,
    status: "occupied",
  },
  {
    id: 10,
    house_name: "Nhà trọ Ninh Kiều 2",
    room_number: "P.103",
    price: 2300000,
    max_renters: 2,
    current_renters: 0,
    status: "maintenance",
  },
  {
    id: 11,
    house_name: "Nhà trọ Ninh Kiều 2",
    room_number: "P.201",
    price: 2600000,
    max_renters: 3,
    current_renters: 2,
    status: "occupied",
  },
  {
    id: 12,
    house_name: "Nhà trọ Ninh Kiều 2",
    room_number: "P.202",
    price: 2600000,
    max_renters: 3,
    current_renters: 0,
    status: "available",
  },
  {
    id: 13,
    house_name: "Nhà trọ Ninh Kiều 2",
    room_number: "P.203",
    price: 2600000,
    max_renters: 3,
    current_renters: 3,
    status: "occupied",
  },
  {
    id: 14,
    house_name: "Nhà trọ Ninh Kiều 2",
    room_number: "P.301",
    price: 2900000,
    max_renters: 4,
    current_renters: 0,
    status: "available",
  },
  {
    id: 15,
    house_name: "Nhà trọ Nam Long",
    room_number: "P.101",
    price: 3200000,
    max_renters: 2,
    current_renters: 2,
    status: "occupied",
  },
  {
    id: 16,
    house_name: "Nhà trọ Nam Long",
    room_number: "P.102",
    price: 3200000,
    max_renters: 2,
    current_renters: 0,
    status: "available",
  },
  {
    id: 17,
    house_name: "Nhà trọ Nam Long",
    room_number: "P.201",
    price: 3500000,
    max_renters: 3,
    current_renters: 3,
    status: "occupied",
  },
  {
    id: 18,
    house_name: "Nhà trọ Nam Long",
    room_number: "P.202",
    price: 3500000,
    max_renters: 3,
    current_renters: 1,
    status: "occupied",
  },
  {
    id: 19,
    house_name: "Nhà trọ Nam Long",
    room_number: "P.301",
    price: 4000000,
    max_renters: 4,
    current_renters: 0,
    status: "maintenance",
  },
  {
    id: 20,
    house_name: "Nhà trọ Nam Long",
    room_number: "P.302",
    price: 4000000,
    max_renters: 4,
    current_renters: 0,
    status: "available",
  },
];

export default function TenantFindRoomPage() {
  const navigate = useNavigate();
  const [rooms] = useState(MOCK_ROOMS);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch =
      room.room_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      room.house_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || room.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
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
      {/* KHỐI 2: THANH LỌC & TÌM KIẾM */}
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
            <option value="available">Còn trống</option>
            <option value="occupied">Đã cho thuê</option>
            <option value="maintenance">Đang bảo trì</option>
          </select>
        </div>
      </div>

      {/* KHỐI 3: RENDER QUA ROOMCARD */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredRooms.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            actionButton={
              <button
                type="button"
                onClick={() => navigate(`/rooms/${room.id}`)}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition cursor-pointer"
              >
                Xem chi tiết ➔
              </button>
            }
          />
        ))}
      </div>
    </div>
  );
}
