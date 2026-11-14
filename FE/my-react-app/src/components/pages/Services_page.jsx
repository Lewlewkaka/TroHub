import React, { useState } from "react";
import {
  Wrench,
  Wifi,
  Trash2,
  Bike,
  Sparkles,
  Shirt,
  Zap,
  Droplets,
} from "lucide-react";
import Badge from "../ui/Badge";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";
import ServiceCard from "../ui/service/ServiceCard";
import ServiceFormModal from "../ui/service/ServiceFormModal";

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
  const [systemServices, setSystemServices] = useState(INITIAL_SYSTEM_SERVICES);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);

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

      <div className="flex items-center justify-between rounded-md border border-gray-100 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <SearchBar
          placeholder="Tìm theo tên dịch vụ hoặc mô tả..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredServices.map((item) => (
          <ServiceCard
            key={item.id}
            service={item}
            unitLabel={UNIT_MAP[item.unit] || "tháng"}
            onToggleStatus={handleToggleStatus}
            onEdit={handleOpenModal}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <ServiceFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isEditing={Boolean(editingService)}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
