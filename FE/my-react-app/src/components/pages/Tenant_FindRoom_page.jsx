import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Filter } from "lucide-react";
import SaleRoomCard from "../ui/SaleRoomCard";
import SearchBar from "../ui/SearchBar";

const MOCK_ROOMS = [
  {
    id: 1,
    title: "Phòng trọ cao cấp full nội thất ngay ĐH Cần Thơ",
    house_name: "Nhà trọ Ninh Kiều 1",
    room_number: "P.101",
    price: 2500000,
    area: 25,
    max_renters: 2,
    current_renters: 0,
    status: "available",
    address: "Hẻm 51, Đường 3/2, P. Xuân Khánh, Q. Ninh Kiều, Cần Thơ",
    landlordName: "Cô Ba Cần Thơ",
    landlordAvatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    postedTime: "10 phút trước",
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    id: 2,
    title: "Studio gác lửng ban công thoáng mát, giờ giấc tự do",
    house_name: "Nhà trọ Ninh Kiều 1",
    room_number: "P.102",
    price: 2800000,
    area: 28,
    max_renters: 3,
    current_renters: 0,
    status: "available",
    address: "Hẻm 51, Đường 3/2, P. Xuân Khánh, Q. Ninh Kiều, Cần Thơ",
    landlordName: "Chú Minh",
    landlordAvatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    postedTime: "1 giờ trước",
    images: [
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    id: 3,
    title: "Phòng trọ mới xây có máy lạnh, kệ bếp nấu ăn riêng",
    house_name: "Nhà trọ Ninh Kiều 2",
    room_number: "P.201",
    price: 2200000,
    area: 20,
    max_renters: 2,
    current_renters: 2,
    status: "occupied",
    address: "Số 12 Ngô Quyền, P. An Cư, Q. Ninh Kiều, Cần Thơ",
    landlordName: "Anh Hùng",
    landlordAvatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    postedTime: "3 giờ trước",
    images: [
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    id: 4,
    title: "Phòng đơn giá rẻ cho sinh viên, an ninh camera 24/7",
    house_name: "Nhà trọ Ninh Kiều 2",
    room_number: "P.202",
    price: 1800000,
    area: 18,
    max_renters: 1,
    current_renters: 0,
    status: "available",
    address: "Số 12 Ngô Quyền, P. An Cư, Q. Ninh Kiều, Cần Thơ",
    landlordName: "Anh Hùng",
    landlordAvatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    postedTime: "Hôm qua",
    images: [
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    id: 5,
    title: "Căn hộ mini cao cấp full nội thất KDC Nam Long",
    house_name: "Nhà trọ Nam Long",
    room_number: "P.301",
    price: 4200000,
    area: 40,
    max_renters: 4,
    current_renters: 0,
    status: "available",
    address: "Đường số 3, KDC Nam Long, P. Hưng Thạnh, Q. Cái Răng, Cần Thơ",
    landlordName: "Chị Thảo",
    landlordAvatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    postedTime: "Hôm nay",
    images: [
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1540518614846-7ede433c4ef4?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    id: 6,
    title: "Phòng trọ tiện nghi, có bếp và ban công thoáng đãng",
    house_name: "Nhà trọ Nam Long",
    room_number: "P.302",
    price: 3500000,
    area: 32,
    max_renters: 3,
    current_renters: 0,
    status: "maintenance",
    address: "Đường số 3, KDC Nam Long, P. Hưng Thạnh, Q. Cái Răng, Cần Thơ",
    landlordName: "Chị Thảo",
    landlordAvatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    postedTime: "2 ngày trước",
    images: [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    id: 7,
    title: "Phòng trọ khép kín gần ĐH Y Dược, đầy đủ tiện nghi",
    house_name: "Nhà trọ Hưng Lợi",
    room_number: "P.104",
    price: 2300000,
    area: 22,
    max_renters: 2,
    current_renters: 2,
    status: "occupied",
    address: "Hẻm 132 Đường 3/2, P. Hưng Lợi, Q. Ninh Kiều, Cần Thơ",
    landlordName: "Bác Sáu",
    landlordAvatar:
      "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
    postedTime: "3 ngày trước",
    images: [
      "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80",
    ],
  },
  {
    id: 8,
    title: "Phòng trọ sạch sẽ, wifi tốc độ cao, có máy giặt chung",
    house_name: "Nhà trọ Hưng Lợi",
    room_number: "P.205",
    price: 2000000,
    area: 22,
    max_renters: 2,
    current_renters: 0,
    status: "available",
    address: "Hẻm 132 Đường 3/2, P. Hưng Lợi, Q. Ninh Kiều, Cần Thơ",
    landlordName: "Bác Sáu",
    landlordAvatar:
      "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
    postedTime: "4 ngày trước",
    images: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1540518614846-7ede433c4ef4?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
    ],
  },
];

export default function TenantFindRoomPage() {
  const navigate = useNavigate();
  const [rooms] = useState(MOCK_ROOMS);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredRooms = rooms.filter((room) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      room.room_number.toLowerCase().includes(term) ||
      room.house_name.toLowerCase().includes(term) ||
      (room.title && room.title.toLowerCase().includes(term)) ||
      (room.address && room.address.toLowerCase().includes(term));
    const matchesStatus =
      statusFilter === "all" || room.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* KHỐI 1: HEADER */}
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
          placeholder="Tìm theo số phòng, tên nhà, tiêu đề hoặc địa chỉ..."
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

      {/* KHỐI 3: DANH SÁCH PHÒNG (SALEROOMCARD) */}
      <div className="flex flex-col gap-4">
        {filteredRooms.length > 0 ? (
          filteredRooms.map((room) => (
            <div
              key={room.id}
              onClick={() => navigate(`/rooms/${room.id}`)}
            >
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
          ))
        ) : (
          <div className="text-center py-12 text-neutral-500 dark:text-neutral-400">
            Không tìm thấy phòng trọ phù hợp.
          </div>
        )}
      </div>
    </div>
  );
}
