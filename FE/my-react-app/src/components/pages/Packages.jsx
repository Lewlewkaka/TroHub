import { useState, useEffect } from "react";
import { Star, Zap, Crown, Gem, Rocket, Loader2 } from "lucide-react";
import Modal from "../ui/Modal";
import Badge from "../ui/Badge";
import AddButton from "../ui/Add_button";
import ServiceCard from "../ui/ServiceCard";
import api from "../util/api";

// Hàm quy đổi số ngày (từ BE) sang unit (cho FE hiển thị)
const mapDaysToUnit = (days) => {
  if (days >= 365) return "year";
  if (days >= 180) return "halfyear";
  if (days >= 90) return "quarter";
  return "month";
};

// Hàm quy đổi unit (từ FE) sang số ngày (để gửi xuống BE)
const mapUnitToDays = (unit) => {
  switch (unit) {
    case "year":
      return 365;
    case "halfyear":
      return 180;
    case "quarter":
      return 90;
    default:
      return 30; // month
  }
};

// Mảng icon xoay vòng thể hiện cấp bậc (Sao -> Tia chớp -> Vương miện -> Kim cương -> Tên lửa)
const ICONS = [Star, Zap, Crown, Gem, Rocket];

const DEFAULT_FORM_DATA = {
  name: "",
  price: "",
  unit: "month",
  description: "",
};

export default function PackagesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);

  // ─── 1. FETCH DATA TỪ BE ─────────────────────────────────
  const fetchServices = async () => {
    setLoading(true);
    try {
      const data = await api.get("/package/all");

      // Map data từ BE sang cấu trúc UI đang cần
      const mappedData = data.map((pkg, index) => ({
        id: pkg.id,
        name: pkg.name,
        price: pkg.price,
        unit: mapDaysToUnit(pkg.durationDays), // 30 -> "month"
        icon: ICONS[index % ICONS.length], // Cấp icon vòng tròn
        description: pkg.description,
        appliedRooms: 0, // BE chưa có trường này, tạm để 0
        isActive: true, // BE chưa có trường này, tạm để true
      }));

      setServices(mappedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // ─── 2. HANDLE SUBMIT (THÊM / SỬA) ───────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.price) {
      alert("Vui lòng nhập tên gói và giá!");
      return;
    }

    // Chuẩn bị payload khớp với schema PackageCreate của BE
    const payload = {
      name: formData.name,
      price: Number(formData.price),
      durationDays: mapUnitToDays(formData.unit), // "month" -> 30
      description: formData.description,
      // Những trường này nếu BE bắt buộc thì phải thêm vào Form:
      maxHouses: 5,
      maxRooms: 50,
    };

    try {
      if (editingService) {
        // Nếu đang sửa -> Gọi PUT
        await api.put(`/api/packages/${editingService.id}`, payload);
        alert("Cập nhật gói thành công!");
      } else {
        // Nếu đang thêm -> Gọi POST
        await api.post("/api/packages", payload);
        alert("Tạo gói thành công!");
      }

      setIsModalOpen(false);
      fetchServices(); // Load lại danh sách để thấy thay đổi
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  // ─── 3. HANDLE DELETE ────────────────────────────────────
  const handleDelete = async (id, name) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa gói "${name}"?`)) {
      try {
        await api.delete(`/api/packages/${id}`);
        alert("Xóa thành công!");
        fetchServices(); // Load lại danh sách
      } catch (err) {
        alert("Lỗi khi xóa: " + err.message);
      }
    }
  };

  // (Tạm giữ nguyên hàm toggle status - chỉ đổi UI, chưa gọi API)
  const handleToggleStatus = (id) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s)),
    );
  };

  const handleOpenModal = (service = null) => {
    setEditingService(service);
    setFormData(
      service
        ? {
            name: service.name,
            price: service.price,
            unit: service.unit,
            description: service.description,
          }
        : DEFAULT_FORM_DATA,
    );
    setIsModalOpen(true);
  };

  // ─── RENDER LOADING / ERROR ──────────────────────────────
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-rose-500 mt-10">
        Lỗi tải dữ liệu: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Gói dịch vụ hệ thống
            </h1>
            <Badge variant="info" size="xs">
              {services.length} gói
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
            Các gói SaaS mà chủ trọ có thể đăng ký để sử dụng phần mềm quản lý
            nhà trọ
          </p>
        </div>

        <AddButton type="gói dịch vụ" onClick={() => handleOpenModal()} />
      </div>

      {/* DANH SÁCH */}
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

      {/* MODAL THÊM / SỬA */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          editingService ? "Chỉnh sửa Gói dịch vụ" : "Thêm Gói dịch vụ mới"
        }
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
              className="rounded-xl bg-neutral-900 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-neutral-800 cursor-pointer"
            >
              {editingService ? "Cập nhật" : "Tạo gói"}
            </button>
          </>
        }
      >
        <form id="service-form" onSubmit={handleSubmit} className="space-y-4">
          {/* Tên */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
              Tên gói <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="VD: Gói Cơ Bản, Gói Pro, Gói Premium..."
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Giá */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                Giá gói (VNĐ) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                placeholder="VD: 299000"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
              />
            </div>

            {/* Thời hạn */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                Thời hạn gói
              </label>
              <select
                value={formData.unit}
                onChange={(e) =>
                  setFormData({ ...formData, unit: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
              >
                <option value="month">1 tháng</option>
                <option value="quarter">3 tháng</option>
                <option value="halfyear">6 tháng</option>
                <option value="year">1 năm</option>
              </select>
            </div>
          </div>

          {/* Mô tả */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
              Mô tả gói
            </label>
            <textarea
              rows={2}
              placeholder="Mô tả đối tượng phù hợp..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
