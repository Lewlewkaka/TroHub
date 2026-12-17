import { useState, useEffect } from "react";
import {
  Star,
  Zap,
  Crown,
  Gem,
  Rocket,
  Loader2,
  Users,
  Edit2,
  CalendarClock,
} from "lucide-react";
import Modal from "../ui/Modal";
import Badge from "../ui/Badge";
import AddButton from "../ui/Add_button";
import ServiceCard from "../ui/ServiceCard";
import api from "../util/api";

const mapDaysToUnit = (days) => {
  if (days >= 365) return "year";
  if (days >= 180) return "halfyear";
  if (days >= 90) return "quarter";
  return "month";
};

const mapUnitToDays = (unit) => {
  switch (unit) {
    case "year":
      return 365;
    case "halfyear":
      return 180;
    case "quarter":
      return 90;
    default:
      return 30;
  }
};

const ICONS = [Star, Zap, Crown, Gem, Rocket];

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "—";

const DEFAULT_FORM_DATA = {
  name: "",
  price: "",
  unit: "month",
  maxHouses: 1,
  maxRooms: 10,
  description: "",
};

export default function PackagesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);

  const [detailService, setDetailService] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const [packages, packageUsage] = await Promise.all([
        api.get("/package/all"),
        api.get("/admin/dashboard/categorychart"),
      ]);

      const mappedData = packages.map((pkg, index) => {
        const usage = packageUsage.find((item) => item.label === pkg.name) || {};

        return {
          id: pkg.id,
          name: pkg.name,
          price: Number(pkg.price),
          unit: mapDaysToUnit(pkg.durationDays),
          maxHouses: pkg.maxHouses,
          maxRooms: pkg.maxRooms,
          icon: ICONS[index % ICONS.length],
          description: pkg.description,
          usagePercent: usage.percent || 0,
          usageCount: usage.count || 0,
          isActive: true,
        };
      });

      setServices(mappedData);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.price ||
      !formData.maxHouses ||
      !formData.maxRooms
    ) {
      alert("Vui lòng nhập đầy đủ tên, giá, giới hạn dãy nhà và phòng!");
      return;
    }

    const payload = {
      name: formData.name,
      price: Number(formData.price),
      durationDays: mapUnitToDays(formData.unit),
      description: formData.description,
      maxHouses: Number(formData.maxHouses),
      maxRooms: Number(formData.maxRooms),
    };

    try {
      if (editingService) {
        await api.put(`/package/${editingService.id}`, payload);
        alert("Cập nhật gói thành công!");
      } else {
        await api.post("/package/add", payload);
        alert("Tạo gói thành công!");
      }

      setIsModalOpen(false);
      fetchServices();
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa gói "${name}"?`)) {
      try {
        await api.delete(`/package/${id}`);
        alert("Xóa thành công!");
        fetchServices();
      } catch (err) {
        alert("Không thể xóa: " + err.message);
      }
    }
  };

  const handleToggleStatus = (id) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s)),
    );
  };

  const handleOpenModal = (service = null) => {
    setEditingService(service);
    if (service) {
      setFormData({
        name: service.name,
        price: service.price,
        unit: service.unit,
        maxHouses: service.maxHouses,
        maxRooms: service.maxRooms,
        description: service.description,
      });
    } else {
      setFormData(DEFAULT_FORM_DATA);
    }
    setIsModalOpen(true);
  };

  const openDetailModal = async (service) => {
    setDetailService(service);
    setDetailData(null);
    setDetailError(null);
    setDetailLoading(true);
    try {
      const data = await api.get(`/package/${service.id}/subscribers`);
      setDetailData(data);
    } catch (err) {
      setDetailError(err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetailModal = () => {
    setDetailService(null);
    setDetailData(null);
    setDetailError(null);
    setDetailLoading(false);
  };

  const handleEditFromDetail = () => {
    const service = detailService;
    closeDetailModal();
    if (service) handleOpenModal(service);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#61afef]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-[#e06c75] mt-10">
        Lỗi tải dữ liệu: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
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
          <p className="mt-1 text-sm text-slate-600 dark:text-neutral-400">
            Các gói SaaS mà chủ trọ có thể đăng ký để sử dụng phần mềm quản lý
            nhà trọ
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
            onView={openDetailModal}
            onDelete={handleDelete}
          />
        ))}
      </div>

      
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
              className="rounded-md px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 cursor-pointer dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="service-form"
              className="rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-neutral-800 cursor-pointer"
            >
              {editingService ? "Cập nhật" : "Tạo gói"}
            </button>
          </>
        }
      >
        <form id="service-form" onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
              Tên gói <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="VD: Gói Cơ Bản, Gói Pro, Gói Premium..."
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#61afef] dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                Giá gói (VNĐ) <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="number"
                required
                min={0}
                placeholder="VD: 299000"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#61afef] dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
              />
            </div>

            
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                Thời hạn gói
              </label>
              <select
                value={formData.unit}
                onChange={(e) =>
                  setFormData({ ...formData, unit: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#61afef] dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
              >
                <option value="month">1 tháng</option>
                <option value="quarter">3 tháng</option>
                <option value="halfyear">6 tháng</option>
                <option value="year">1 năm</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                Giới hạn dãy nhà <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="number"
                required
                min={1}
                placeholder="VD: 5"
                value={formData.maxHouses}
                onChange={(e) =>
                  setFormData({ ...formData, maxHouses: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#61afef] dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
              />
            </div>

            
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-neutral-300">
                Giới hạn số phòng <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="number"
                required
                min={1}
                placeholder="VD: 50"
                value={formData.maxRooms}
                onChange={(e) =>
                  setFormData({ ...formData, maxRooms: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#61afef] dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
              />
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
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#61afef] dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-100"
            />
          </div>
        </form>
      </Modal>

      
      <Modal
        isOpen={!!detailService}
        onClose={closeDetailModal}
        title="Chi tiết gói dịch vụ"
        description={detailService?.name}
        maxWidth="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={closeDetailModal}
              className="rounded-md px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 cursor-pointer dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={handleEditFromDetail}
              className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-neutral-800 cursor-pointer"
            >
              <Edit2 className="h-3.5 w-3.5" />
              Chỉnh sửa gói
            </button>
          </>
        }
      >
        {detailLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-[#61afef]" />
          </div>
        ) : detailError ? (
          <p className="text-sm text-[#e06c75]">
            Lỗi tải dữ liệu: {detailError}
          </p>
        ) : (
          detailData && (
            <div className="space-y-5">
              
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-md border border-slate-100 bg-slate-50/80 p-3 dark:border-neutral-800 dark:bg-neutral-800/40">
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Đơn giá
                  </p>
                  <p className="mt-1 text-sm font-bold text-neutral-900 dark:text-neutral-200">
                    {Number(detailData.package.price).toLocaleString("vi-VN")} đ
                  </p>
                </div>
                <div className="rounded-md border border-slate-100 bg-slate-50/80 p-3 dark:border-neutral-800 dark:bg-neutral-800/40">
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Thời hạn
                  </p>
                  <p className="mt-1 text-sm font-bold text-neutral-900 dark:text-neutral-200">
                    {detailData.package.durationDays} ngày
                  </p>
                </div>
                <div className="rounded-md border border-slate-100 bg-slate-50/80 p-3 dark:border-neutral-800 dark:bg-neutral-800/40">
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Giới hạn dãy nhà
                  </p>
                  <p className="mt-1 text-sm font-bold text-neutral-900 dark:text-neutral-200">
                    {detailData.package.maxHouses}
                  </p>
                </div>
                <div className="rounded-md border border-slate-100 bg-slate-50/80 p-3 dark:border-neutral-800 dark:bg-neutral-800/40">
                  <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                    Giới hạn phòng
                  </p>
                  <p className="mt-1 text-sm font-bold text-neutral-900 dark:text-neutral-200">
                    {detailData.package.maxRooms}
                  </p>
                </div>
              </div>

              {detailData.package.description && (
                <p className="text-xs leading-relaxed text-slate-600 dark:text-neutral-400">
                  {detailData.package.description}
                </p>
              )}

              
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    <Users className="h-4 w-4 text-[#61afef]" />
                    Chủ trọ đang sử dụng
                  </h4>
                  <Badge variant="info" size="xs">
                    {detailData.total} người
                  </Badge>
                </div>

                {detailData.total === 0 ? (
                  <p className="rounded-md border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-neutral-800 dark:text-neutral-400">
                    Chưa có chủ trọ nào đang dùng gói này.
                  </p>
                ) : (
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1 custom-scrollbar">
                    {detailData.subscribers.map((subscriber) => (
                      <div
                        key={subscriber.landlordId}
                        className="flex items-center gap-3 rounded-md border border-slate-100 p-3 dark:border-neutral-800"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#61afef]/15 text-sm font-bold text-[#61afef]">
                          {subscriber.name?.charAt(0)?.toUpperCase() || "?"}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-neutral-100">
                            {subscriber.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-500 dark:text-neutral-400">
                            {subscriber.email}
                            {subscriber.phone ? ` • ${subscriber.phone}` : ""}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="flex items-center justify-end gap-1 text-[11px] text-slate-500 dark:text-neutral-400">
                            <CalendarClock className="h-3 w-3" />
                            Hết hạn {formatDate(subscriber.endDate)}
                          </p>
                          <p className="text-[11px] font-semibold text-[#98c379]">
                            Còn {subscriber.daysLeft} ngày
                            {subscriber.autoRenew ? " • Tự gia hạn" : ""}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </Modal>
    </div>
  );
}
