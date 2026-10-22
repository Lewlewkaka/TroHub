import { useState } from "react";
import { Wrench, Wifi, Trash2, Bike, Sparkles, Shirt } from "lucide-react";
import Modal from "../ui/Modal";
import Badge from "../ui/Badge";
import AddButton from "../ui/Add_button";
import ServiceCard from "../ui/ServiceCard";

// Mock data: Gói dịch vụ hệ thống (SaaS Package)
// Lưu ý: giữ nguyên field `unit` (thời hạn gói) và `appliedRooms` (số landlord đang dùng)
// để ServiceCard không cần sửa structure
const INITIAL_SERVICES = [
  {
    id: 1,
    name: "Gói Free",
    price: 0,
    unit: "month",
    icon: Sparkles,
    description: "Miễn phí 30 ngày dùng thử. Tối đa 1 dãy trọ và 5 phòng.",
    appliedRooms: 42,
    isActive: true,
  },
  {
    id: 2,
    name: "Gói Plus",
    price: 99000,
    unit: "month",
    icon: Wifi,
    description: "Phù hợp chủ trọ nhỏ. Quản lý 1 dãy trọ, tối đa 10 phòng.",
    appliedRooms: 128,
    isActive: true,
  },
  {
    id: 3,
    name: "Gói Pro",
    price: 299000,
    unit: "month",
    icon: Bike,
    description: "Dành cho chủ trọ chuyên nghiệp. Quản lý 5 dãy trọ, tối đa 50 phòng, báo cáo doanh thu chi tiết.",
    appliedRooms: 67,
    isActive: true,
  },
  {
    id: 4,
    name: "Gói Premium",
    price: 599000,
    unit: "quarter",
    icon: Trash2,
    description: "Cho chuỗi nhà trọ lớn. Quản lý 20 dãy trọ, tối đa 300 phòng, hỗ trợ 24/7.",
    appliedRooms: 15,
    isActive: true,
  },
  {
    id: 5,
    name: "Gói Enterprise",
    price: 1999000,
    unit: "year",
    icon: Shirt,
    description: "Không giới hạn số dãy trọ và phòng. Có phân quyền nhân viên và API tích hợp.",
    appliedRooms: 3,
    isActive: false,
  },
];

const DEFAULT_FORM_DATA = { name: "", price: "", unit: "month", description: "" };

export default function PackagesPage() {
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);

  const handleOpenModal = (service = null) => {
    setEditingService(service);
    setFormData(
      service
        ? { name: service.name, price: service.price, unit: service.unit, description: service.description }
        : DEFAULT_FORM_DATA
    );
    setIsModalOpen(true);
  };

  const handleToggleStatus = (id) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price) {
      alert("Vui lòng nhập tên gói và giá!");
      return;
    }

    if (editingService) {
      setServices((prev) =>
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
      setServices([newSvc, ...services]);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa gói "${name}"?`)) {
      setServices((prev) => prev.filter((s) => s.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Gói dịch vụ hệ thống</h1>
            <Badge variant="info" size="xs">
              {services.length} gói
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
            Các gói SaaS mà chủ trọ có thể đăng ký để sử dụng phần mềm quản lý nhà trọ
          </p>
        </div>

        <AddButton type="gói dịch vụ" onClick={() => handleOpenModal()} />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {services.map((item) => (
          <ServiceCard
            key={item.id}
            item={item}
            onToggleStatus={handleToggleStatus}
            onEdit={handleOpenModal}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingService ? "Chỉnh sửa Gói dịch vụ" : "Thêm Gói dịch vụ mới"}
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 cursor-pointer dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="service-form"
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700 cursor-pointer"
            >
              {editingService ? "Cập nhật" : "Tạo gói"}
            </button>
          </>
        }
      >
        <form id="service-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
              Tên gói <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="VD: Gói Cơ Bản, Gói Pro, Gói Premium..."
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                Giá gói (VNĐ) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                placeholder="VD: 299000"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                Thời hạn gói
              </label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
              >
                <option value="month">1 tháng</option>
                <option value="quarter">3 tháng</option>
                <option value="halfyear">6 tháng</option>
                <option value="year">1 năm</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
              Mô tả gói
            </label>
            <textarea
              rows={2}
              placeholder="Mô tả đối tượng phù hợp, giới hạn số nhà / phòng, tính năng nổi bật..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}