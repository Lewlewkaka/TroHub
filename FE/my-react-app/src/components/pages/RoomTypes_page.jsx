import React, { useState } from "react";
import {
  LayoutGrid,
  List,
  Edit2,
  Trash2,
  Layers,
  Maximize2,
  Users,
  Banknote,
  Check,
  Sparkles,
  Wind,
  Flame,
  Tv,
  Refrigerator,
  Wifi,
  Bed,
  DoorOpen,
  CookingPot,
  KeyRound
} from "lucide-react";
import Modal from "../ui/Modal";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";
import Badge from "../ui/Badge";

const AVAILABLE_AMENITIES = [
  { id: "ac", label: "Điều hòa", icon: Wind },
  { id: "heater", label: "Nước nóng lạnh", icon: Flame },
  { id: "balcony", label: "Ban công riêng", icon: DoorOpen },
  { id: "fridge", label: "Tủ lạnh", icon: Refrigerator },
  { id: "tv", label: "Tivi", icon: Tv },
  { id: "wifi", label: "Wifi tốc độ cao", icon: Wifi },
  { id: "bed", label: "Giường nệm cao cấp", icon: Bed },
  { id: "kitchen", label: "Bếp nấu riêng", icon: CookingPot },
  { id: "smartlock", label: "Khóa vân tay", icon: KeyRound },
];

const INITIAL_ROOM_TYPES = [
  {
    id: 1,
    name: "Phòng VIP Ban Công",
    price: 3500000,
    area: 28,
    maxRenters: 3,
    description: "Phòng cao cấp có ban công thoáng mát đón gió trời, đầy đủ tiện nghi khép kín cao cấp.",
    amenities: ["ac", "heater", "balcony", "fridge", "wifi", "bed", "smartlock"],
    roomCount: 6,
    color: "from-blue-600 to-indigo-600",
  },
  {
    id: 2,
    name: "Căn Hộ Studio Gác Lửng",
    price: 4200000,
    area: 35,
    maxRenters: 4,
    description: "Thiết kế gác lửng hiện đại, trần cao thoáng đãng, thích hợp nhóm bạn hoặc gia đình trẻ.",
    amenities: ["ac", "heater", "fridge", "wifi", "bed", "kitchen", "smartlock"],
    roomCount: 4,
    color: "from-purple-600 to-pink-600",
  },
  {
    id: 3,
    name: "Phòng Tiêu Chuẩn (Standard)",
    price: 2500000,
    area: 20,
    maxRenters: 2,
    description: "Phòng đơn giản, gọn gàng, trang bị thiết bị cơ bản, chi phí tiết kiệm cho sinh viên/người đi làm.",
    amenities: ["ac", "heater", "wifi", "bed"],
    roomCount: 8,
    color: "from-emerald-600 to-teal-600",
  },
  {
    id: 4,
    name: "Phòng Đơn Tiết Kiệm",
    price: 1800000,
    area: 15,
    maxRenters: 1,
    description: "Phòng 1 người ở, nhỏ gọn, yên tĩnh, có cửa sổ trời thông thoáng.",
    amenities: ["heater", "wifi", "bed"],
    roomCount: 2,
    color: "from-amber-500 to-orange-600",
  },
];

export default function RoomTypesPage() {
  const [roomTypes, setRoomTypes] = useState(INITIAL_ROOM_TYPES);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'table'

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingType, setEditingType] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    area: "",
    maxRenters: "2",
    description: "",
    amenities: [],
  });

  const handleOpenAddModal = () => {
    setEditingType(null);
    setFormData({
      name: "",
      price: "",
      area: "",
      maxRenters: "2",
      description: "",
      amenities: ["ac", "heater", "wifi"],
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingType(item);
    setFormData({
      name: item.name,
      price: item.price,
      area: item.area,
      maxRenters: item.maxRenters,
      description: item.description,
      amenities: item.amenities || [],
    });
    setIsModalOpen(true);
  };

  const handleToggleAmenity = (amenityId) => {
    setFormData((prev) => {
      const exists = prev.amenities.includes(amenityId);
      if (exists) {
        return { ...prev, amenities: prev.amenities.filter((id) => id !== amenityId) };
      }
      return { ...prev, amenities: [...prev.amenities, amenityId] };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price) {
      alert("Vui lòng nhập tên loại phòng và giá thuê mặc định!");
      return;
    }

    if (editingType) {
      setRoomTypes((prev) =>
        prev.map((item) =>
          item.id === editingType.id
            ? {
                ...item,
                name: formData.name,
                price: Number(formData.price),
                area: Number(formData.area),
                maxRenters: Number(formData.maxRenters),
                description: formData.description,
                amenities: formData.amenities,
              }
            : item
        )
      );
    } else {
      const newType = {
        id: Date.now(),
        name: formData.name,
        price: Number(formData.price),
        area: Number(formData.area) || 20,
        maxRenters: Number(formData.maxRenters) || 2,
        description: formData.description || "Mô tả mẫu phòng...",
        amenities: formData.amenities,
        roomCount: 0,
        color: "from-blue-600 to-indigo-600",
      };
      setRoomTypes((prev) => [newType, ...prev]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa loại phòng "${name}"?`)) {
      setRoomTypes((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const filteredTypes = roomTypes.filter((t) =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalRooms = roomTypes.reduce((acc, curr) => acc + (curr.roomCount || 0), 0);
  const avgPrice = Math.round(
    roomTypes.reduce((acc, curr) => acc + curr.price, 0) / (roomTypes.length || 1)
  );

  return (
    <div className="space-y-6">
      {/* 1. HEADER & ACTION BUTTON */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Loại phòng (Room Types)</h1>
            <Badge variant="info" size="xs">
              {roomTypes.length} loại
            </Badge>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Quản lý các mẫu cấu hình phòng mẫu để tái sử dụng khi thêm phòng trọ mới
          </p>
        </div>

        <AddButton onClick={handleOpenAddModal}>
          Thêm loại phòng
        </AddButton>
      </div>

      {/* 2. STATS OVERVIEW */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Tổng mẫu phòng</span>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{roomTypes.length} loại</h3>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
            <Banknote className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Giá thuê trung bình</span>
            <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {avgPrice.toLocaleString("vi-VN")} đ/tháng
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Phòng đang áp dụng</span>
            <h3 className="text-lg font-bold text-purple-600 dark:text-purple-400">{totalRooms} phòng</h3>
          </div>
        </div>
      </div>

      {/* 3. SEARCH & VIEW MODE FILTER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-2xl bg-white dark:bg-gray-900 p-4 border border-gray-100 dark:border-gray-800 shadow-sm">
        <SearchBar
          placeholder="Tìm theo tên loại phòng hoặc mô tả..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200/50 dark:border-gray-700">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`p-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              viewMode === "grid"
                ? "bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
            title="Xem dạng Lưới"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`p-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              viewMode === "table"
                ? "bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
            title="Xem dạng Bảng"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4. MAIN CONTENT (GRID HOẶC TABLE) */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredTypes.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 shadow-sm hover:shadow-xl dark:hover:shadow-gray-950/60 hover:-translate-y-1 transition-all duration-300 group"
            >
              <div>
                {/* Header Card */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                      {item.name}
                    </h3>
                    <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
                      Đang áp dụng: <b className="text-gray-700 dark:text-gray-300">{item.roomCount} phòng</b>
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                      {item.price.toLocaleString("vi-VN")} đ
                    </span>
                    <span className="block text-[10px] text-gray-400">/tháng</span>
                  </div>
                </div>

                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed mb-4">
                  {item.description}
                </p>

                {/* Specs (Diện tích, số người) */}
                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 text-xs mb-4">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                    <Maximize2 className="w-4 h-4 text-blue-500" />
                    <span>Diện tích: <b>{item.area} m²</b></span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                    <Users className="w-4 h-4 text-indigo-500" />
                    <span>Tối đa: <b>{item.maxRenters} người</b></span>
                  </div>
                </div>

                {/* Amenities Badges */}
                <div className="space-y-1.5 mb-4">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
                    Tiện ích đi kèm ({item.amenities?.length || 0}):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.amenities?.map((amenityId) => {
                      const amenity = AVAILABLE_AMENITIES.find((a) => a.id === amenityId);
                      if (!amenity) return null;
                      const IconComponent = amenity.icon;
                      return (
                        <span
                          key={amenityId}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg bg-blue-50/70 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-100/60 dark:border-blue-800/40"
                        >
                          <IconComponent className="w-3 h-3" />
                          {amenity.label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.name)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 rounded-xl transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-gray-400 dark:text-gray-500 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4">Tên loại phòng</th>
                <th className="py-3.5 px-3">Giá mặc định</th>
                <th className="py-3.5 px-3">Diện tích</th>
                <th className="py-3.5 px-3">Sức chứa</th>
                <th className="py-3.5 px-3">Số phòng áp dụng</th>
                <th className="py-3.5 px-3">Tiện ích</th>
                <th className="py-3.5 pr-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filteredTypes.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/50 transition">
                  <td className="py-3.5 px-4 font-bold text-gray-900 dark:text-white">
                    {item.name}
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-blue-600 dark:text-blue-400">
                    {item.price.toLocaleString("vi-VN")} đ
                  </td>
                  <td className="py-3.5 px-3">{item.area} m²</td>
                  <td className="py-3.5 px-3">{item.maxRenters} người</td>
                  <td className="py-3.5 px-3">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      {item.roomCount} phòng
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="text-[11px] text-gray-500 dark:text-gray-400">
                      {item.amenities?.length || 0} tiện ích
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(item)}
                        className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.name)}
                        className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-gray-800 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. MODAL THÊM / SỬA LOẠI PHÒNG */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingType ? "Chỉnh sửa Loại phòng" : "Thêm Loại phòng mới"}
        maxWidth="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition cursor-pointer"
            >
              {editingType ? "Cập nhật" : "Tạo loại phòng"}
            </button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Tên loại phòng <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="VD: Phòng VIP Ban Công, Căn hộ Studio..."
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-gray-900 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Giá thuê mặc định (VNĐ) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                placeholder="VD: 3500000"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-gray-900 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Diện tích (m²)
              </label>
              <input
                type="number"
                placeholder="VD: 25"
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-gray-900 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Số người tối đa
              </label>
              <select
                value={formData.maxRenters}
                onChange={(e) => setFormData({ ...formData, maxRenters: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-gray-900 transition"
              >
                <option value="1">1 người</option>
                <option value="2">2 người</option>
                <option value="3">3 người</option>
                <option value="4">4 người</option>
                <option value="6">6 người</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Mô tả chi tiết loại phòng
            </label>
            <textarea
              rows={2}
              placeholder="Nhập mô tả ngắn về không gian, đối tượng phù hợp..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-gray-900 transition"
            />
          </div>

          {/* Tiện ích Checkboxes */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Tiện ích có sẵn trong phòng:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {AVAILABLE_AMENITIES.map((amenity) => {
                const isSelected = formData.amenities.includes(amenity.id);
                const IconComponent = amenity.icon;
                return (
                  <button
                    key={amenity.id}
                    type="button"
                    onClick={() => handleToggleAmenity(amenity.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? "bg-blue-50 dark:bg-blue-950/50 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 shadow-xs"
                        : "bg-gray-50/70 dark:bg-gray-800/70 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                    }`}
                  >
                    <div
                      className={`flex h-4 w-4 items-center justify-center rounded border ${
                        isSelected
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900"
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                    </div>
                    <IconComponent className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{amenity.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
