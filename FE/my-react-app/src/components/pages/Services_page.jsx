import React, { useState } from "react";
import {
  Wrench,
  Wifi,
  Trash2,
  Bike,
  Sparkles,
  Shirt,
  Edit2,
  Zap,
  Droplets,
} from "lucide-react";
import Modal from "../ui/Modal";
import Badge from "../ui/Badge";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";

// ============================================================
// MOCK DATA: Dịch vụ hệ thống (do Admin quản lý)
// Landlord sẽ chọn từ danh sách này khi setup House của mình
// ============================================================
const UNIT_MAP = {
  room: "phòng / tháng",
  person: "người / tháng",
  quantity: "số lượng sử dụng",
  kwh: "kWh (theo đồng hồ)",
  m3: "m³ (theo đồng hồ)",
};

const INITIAL_SYSTEM_SERVICES = [
  {
    id: 1,
    name: "Điện sinh hoạt",
    price: 3500,
    unit: "kwh",
    icon: Zap,
    description: "Giá điện theo quy định nhà nước, chốt số hàng tháng qua đồng hồ riêng từng phòng.",
    appliedRooms: 0,
    isMetered: true,
    isActive: true,
  },
  {
    id: 2,
    name: "Nước sinh hoạt",
    price: 15000,
    unit: "m3",
    icon: Droplets,
    description: "Nước máy thành phố, tính theo đồng hồ đo riêng từng phòng.",
    appliedRooms: 0,
    isMetered: true,
    isActive: true,
  },
  {
    id: 3,
    name: "Wifi cáp quang",
    price: 100000,
    unit: "room",
    icon: Wifi,
    description: "Gói mạng tốc độ cao 300Mbps, thu cố định theo phòng hàng tháng.",
    appliedRooms: 0,
    isMetered: false,
    isActive: true,
  },
  {
    id: 4,
    name: "Tiền thu gom rác",
    price: 30000,
    unit: "person",
    icon: Trash2,
    description: "Đơn vị môi trường thu gom rác hằng ngày, tính theo đầu người.",
    appliedRooms: 0,
    isMetered: false,
    isActive: true,
  },
  {
    id: 5,
    name: "Phí gửi xe máy",
    price: 100000,
    unit: "quantity",
    icon: Bike,
    description: "Chỗ để xe có camera giám sát, tính theo số xe đăng ký.",
    appliedRooms: 0,
    isMetered: false,
    isActive: true,
  },
  {
    id: 6,
    name: "Vệ sinh hành lang & Khuôn viên",
    price: 50000,
    unit: "room",
    icon: Sparkles,
    description: "Lau dọn cầu thang, khu phơi đồ định kỳ mỗi tuần 2 lần.",
    appliedRooms: 0,
    isMetered: false,
    isActive: false,
  },
  {
    id: 7,
    name: "Máy giặt dùng chung",
    price: 50000,
    unit: "person",
    icon: Shirt,
    description: "Sử dụng máy giặt tự động tại sân thượng, không giới hạn lượt.",
    appliedRooms: 0,
    isMetered: false,
    isActive: false,
  },
];

const DEFAULT_FORM_DATA = {
  name: "",
  price: "",
  unit: "room",
  description: "",
  isMetered: false,
};

export default function SystemServicesPage() {
  // State: danh sách dịch vụ hệ thống
  const [systemServices, setSystemServices] = useState(INITIAL_SYSTEM_SERVICES);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);

  // Mở Modal (gộp Add/Edit)
  const handleOpenModal = (service = null) => {
    setEditingService(service);
    setFormData(
      service
        ? {
            name: service.name,
            price: service.price,
            unit: service.unit,
            description: service.description,
            isMetered: service.isMetered,
          }
        : DEFAULT_FORM_DATA
    );
    setIsModalOpen(true);
  };

  const handleToggleStatus = (id) => {
    setSystemServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price) {
      alert("Vui lòng nhập tên dịch vụ và đơn giá!");
      return;
    }

    if (editingService) {
      setSystemServices((prev) =>
        prev.map((s) =>
          s.id === editingService.id
            ? { ...s, ...formData, price: Number(formData.price) }
            : s
        )
      );
    } else {
      const newSvc = {
        id: Date.now(),
        ...formData,
        price: Number(formData.price),
        icon: Wrench,
        appliedRooms: 0,
        isActive: true,
      };
      setSystemServices([newSvc, ...systemServices]);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa dịch vụ hệ thống "${name}"?`)) {
      setSystemServices((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const filteredServices = systemServices.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* 1. HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Danh mục Dịch vụ Hệ thống
            </h1>
            <Badge variant="info" size="xs">
              {systemServices.length} dịch vụ
            </Badge>
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Các loại dịch vụ mẫu (Điện, Nước, Wifi, Rác...) mà chủ trọ có thể áp dụng cho nhà của mình
          </p>
        </div>

        <AddButton type="dịch vụ hệ thống" onClick={() => handleOpenModal()} />
      </div>

      {/* 2. SEARCH BAR */}
      <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <SearchBar
          placeholder="Tìm theo tên dịch vụ hoặc mô tả..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* 3. GRID CARDS */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredServices.map((item) => {
          const IconComponent = item.icon || Wrench;
          return (
            <div
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition-all duration-300 hover:shadow-xl dark:hover:shadow-gray-950/60 ${
                item.isActive
                  ? "border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-900"
                  : "border-gray-200 bg-gray-50/40 opacity-60 dark:border-gray-800 dark:bg-gray-900/40"
              }`}
            >
              <div>
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-900 dark:text-white">
                        {item.name}
                      </h3>
                      {/* Đổi text: không phải "phòng đang dùng" vì đây là template hệ thống */}
                      <span className="text-[11px] text-gray-400">
                        {item.isMetered ? "Chốt chỉ số hàng tháng" : "Thu cố định hàng tháng"}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item.id)}
                    className="cursor-pointer"
                  >
                    <Badge variant={item.isActive ? "success" : "neutral"} dot size="xs">
                      {item.isActive ? "Đang áp dụng" : "Tạm ẩn"}
                    </Badge>
                  </button>
                </div>

                <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                  {item.description}
                </p>

                <div className="mb-4 flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-800/60">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Đơn giá mặc định:</span>
                  <div className="text-right">
                    <span className="text-base font-extrabold text-blue-600 dark:text-blue-400">
                      {item.price.toLocaleString("vi-VN")} đ
                    </span>
                    <span className="ml-1 text-xs text-gray-400">
                      / {UNIT_MAP[item.unit] || "tháng"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => handleOpenModal(item)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-blue-50 hover:text-blue-600 cursor-pointer dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-blue-950/50"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.name)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 cursor-pointer dark:bg-red-950/40 dark:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. MODAL THÊM / SỬA */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingService ? "Chỉnh sửa Dịch vụ Hệ thống" : "Thêm Dịch vụ Hệ thống"}
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 cursor-pointer dark:text-gray-400 dark:hover:bg-gray-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="service-form"
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700 cursor-pointer"
            >
              {editingService ? "Cập nhật" : "Tạo dịch vụ"}
            </button>
          </>
        }
      >
        <form id="service-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Tên dịch vụ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="VD: Điện sinh hoạt, Nước máy, Wifi..."
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                Đơn giá mặc định (VNĐ) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                placeholder="VD: 3500"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
                Đơn vị tính
              </label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
              >
                <option value="kwh">Theo đồng hồ (kWh)</option>
                <option value="m3">Theo đồng hồ (m³)</option>
                <option value="room">Theo phòng (phòng / tháng)</option>
                <option value="person">Theo đầu người (người / tháng)</option>
                <option value="quantity">Theo số lượng sử dụng</option>
              </select>
            </div>
          </div>

          {/* Checkbox: đánh dấu dịch vụ có chốt chỉ số không */}
          <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-800/60">
            <input
              type="checkbox"
              id="isMetered"
              checked={formData.isMetered}
              onChange={(e) => setFormData({ ...formData, isMetered: e.target.checked })}
              className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label
              htmlFor="isMetered"
              className="cursor-pointer text-xs font-medium text-gray-700 dark:text-gray-300"
            >
              Dịch vụ này cần <strong>chốt chỉ số đồng hồ</strong> hàng tháng (Điện, Nước...)
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Mô tả dịch vụ
            </label>
            <textarea
              rows={2}
              placeholder="Nhập mô tả, quy định hoặc ghi chú áp dụng..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}