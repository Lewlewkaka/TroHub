import React, { useState, useEffect, useMemo } from "react";
import api from "../util/api";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import SaleRoomCard from "../ui/SaleRoomCard";
import RoomFilterBar from "../ui/RoomFilterBar";
import {
  DEFAULT_FILTERS,
  PRICE_OPTIONS,
  AREA_OPTIONS,
  CAPACITY_OPTIONS,
} from "../util/roomFilters";

// Các quận/huyện phổ biến của Cần Thơ — dùng để nhận diện khu vực từ địa chỉ
const CAN_THO_DISTRICTS = [
  "Ninh Kiều",
  "Cái Răng",
  "Bình Thủy",
  "Ô Môn",
  "Thốt Nốt",
  "Phong Điền",
  "Cờ Đỏ",
  "Vĩnh Thạnh",
  "Thới Lai",
];

/**
 * Tách tên quận/huyện từ chuỗi địa chỉ.
 * VD: "10 Lý Tự Trọng, Ninh Kiều, Cần Thơ" -> "Ninh Kiều"
 *     "45 Nguyễn Văn Cừ, Phường An Hòa, Quận Ninh Kiều" -> "Ninh Kiều"
 */
function detectDistrict(address) {
  if (!address) return null;

  const lower = address.toLowerCase();
  const known = CAN_THO_DISTRICTS.find((d) =>
    lower.includes(d.toLowerCase())
  );
  if (known) return known;

  // Fallback: tìm đoạn có "Quận ..." hoặc "Huyện ..."
  const segment = address
    .split(",")
    .map((s) => s.trim())
    .find((s) => /^(quận|huyện|q\.|h\.)\s/i.test(s));

  return segment ? segment.replace(/^(quận|huyện|q\.|h\.)\s+/i, "") : null;
}

// Áp dụng filter + sort cho danh sách phòng
function applyRoomFilters(rooms, filters) {
  const term = filters.searchTerm.trim().toLowerCase();
  const priceRule =
    PRICE_OPTIONS.find((o) => o.value === filters.priceRange) ||
    PRICE_OPTIONS[0];
  const areaRule =
    AREA_OPTIONS.find((o) => o.value === filters.areaRange) || AREA_OPTIONS[0];
  const capacityRule =
    CAPACITY_OPTIONS.find((o) => o.value === filters.capacity) ||
    CAPACITY_OPTIONS[0];

  const result = rooms.filter((room) => {
    const matchesSearch =
      !term ||
      room.room_number?.toLowerCase().includes(term) ||
      room.title?.toLowerCase().includes(term) ||
      room.address?.toLowerCase().includes(term);

    const matchesPrice = priceRule.test(room.price);
    const matchesArea = areaRule.test(room.area);
    const matchesCapacity = capacityRule.test(Number(room.capacity) || 0);
    const matchesDistrict =
      filters.district === "all" || room.district === filters.district;

    return (
      matchesSearch &&
      matchesPrice &&
      matchesArea &&
      matchesCapacity &&
      matchesDistrict
    );
  });

  const sorted = [...result];
  switch (filters.sortBy) {
    case "priceAsc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "priceDesc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "areaDesc":
      sorted.sort((a, b) => b.area - a.area);
      break;
    default: // newest
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
  }
  return sorted;
}

export default function TenantFindRoomPage() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // ─── FETCH DATA ────────────────────────────
  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);
      try {
        const data = await api.get("/api/rooms/listings");

        const mappedData = data.map((item) => {
          // Format ngày tháng: yyyy-mm-dd -> dd/mm/yyyy
          const dateObj = item.createdAt
            ? new Date(item.createdAt)
            : new Date();
          const formattedDate = dateObj.toLocaleDateString("vi-VN");
          const address = item.house?.address || "Đang cập nhật";

          return {
            id: item.id,
            title: item.name
              ? `Phòng ${item.name} - Cao cấp, full nội thất`
              : "Phòng trọ",
            house_name: "Nhà trọ", // BE chưa trả house_name
            room_number: item.name,
            price: Number(item.price) || 0,
            area: Number(item.area) || 0,
            max_renters: item.capacity,
            capacity: item.capacity,
            current_renters: 0,
            status: "available",
            address,
            district: detectDistrict(address),
            createdAt: item.createdAt,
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

  // Danh sách quận/huyện: các quận Cần Thơ + khu vực khác phát hiện được từ dữ liệu
  const districtOptions = useMemo(() => {
    const detected = new Set();
    rooms.forEach((room) => {
      if (room.district) detected.add(room.district);
    });
    const extras = Array.from(detected)
      .filter((d) => !CAN_THO_DISTRICTS.includes(d))
      .sort((a, b) => a.localeCompare(b, "vi"));
    return [...CAN_THO_DISTRICTS, ...extras];
  }, [rooms]);

  const filteredRooms = useMemo(
    () => applyRoomFilters(rooms, filters),
    [rooms, filters]
  );

  const hasActiveFilters = Object.keys(DEFAULT_FILTERS).some(
    (key) => filters[key] !== DEFAULT_FILTERS[key]
  );

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => setFilters({ ...DEFAULT_FILTERS });

  // ─── RENDER ──────────────────────────────────────────────
  return (
    <div className="space-y-5">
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
      <RoomFilterBar
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleReset}
        districtOptions={districtOptions}
        resultCount={filteredRooms.length}
        loading={loading}
        hasActiveFilters={hasActiveFilters}
      />

      {/* LIST */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-20">
          <Loader2 className="mb-3 h-8 w-8 animate-spin text-blue-500" />
          <p className="text-sm text-neutral-500">Đang tìm phòng trống...</p>
        </div>
      ) : error ? (
        <div className="py-12 text-center">
          <p className="mb-2 text-sm font-medium text-rose-500">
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
                    className="cursor-pointer rounded-lg bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 dark:bg-blue-950/50 dark:text-blue-400 dark:hover:bg-blue-900/50"
                  >
                    Xem chi tiết ➔
                  </button>
                }
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="py-12 text-center text-neutral-500 dark:text-neutral-400">
          Không tìm thấy phòng trọ phù hợp.
        </div>
      )}
    </div>
  );
}
