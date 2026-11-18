import React, { useEffect, useMemo, useState } from "react";
import { Building2 } from "lucide-react";
import Badge from "../ui/Badge";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";
import api from "../util/api";
import ServiceCard from "../ui/service/ServiceCard";
import ServiceFormModal from "../ui/service/ServiceFormModal";

const DEFAULT_FORM_DATA = {
  name: "",
  price: "",
  unit: "kWh",
  isDefault: true,
  houseId: "",
};

export default function ServicesPage() {
  const [houses, setHouses] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedHouse, setSelectedHouse] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    api
      .get("/house/all")
      .then((data) => {
        if (cancelled) return;
        setHouses(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const query =
      selectedHouse === "all" ? "" : `?house_id=${selectedHouse}`;

    api
      .get(`/service${query}`)
      .then((data) => {
        if (cancelled) return;
        setServices(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setServices([]);
        setError(err.message);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedHouse, reloadKey]);

  const handleOpenModal = (service = null) => {
    setEditingService(service);
    setFormData(
      service
        ? {
            name: service.name,
            price: String(service.price),
            unit: service.unit,
            isDefault: service.isDefault !== false,
            houseId: service.houseId,
          }
        : {
            ...DEFAULT_FORM_DATA,
            houseId:
              selectedHouse !== "all"
                ? selectedHouse
                : houses[0]?.id || "",
          }
    );
    setError("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    const price = Number(formData.price);

    if (!formData.houseId) {
      setError("Vui lòng chọn dãy trọ áp dụng dịch vụ");
      return;
    }
    if (!formData.name.trim() || !formData.price || price < 0) {
      setError("Vui lòng nhập tên dịch vụ và đơn giá hợp lệ");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      price,
      unit: formData.unit,
      isMetered: formData.unit === "kWh" || formData.unit === "m3",
      isDefault: formData.isDefault,
      houseId: formData.houseId,
    };

    setSaving(true);
    setError("");
    try {
      if (editingService) {
        await api.put(`/service/${editingService.id}`, payload);
      } else {
        await api.post("/service", payload);
      }
      setIsModalOpen(false);
      setReloadKey((prev) => prev + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa dịch vụ "${name}"?`)) return;

    setError("");
    try {
      await api.delete(`/service/${id}`);
      setReloadKey((prev) => prev + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredServices = useMemo(
    () =>
      services.filter((service) =>
        service.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
      ),
    [services, searchTerm]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Dịch vụ theo dãy trọ
            </h1>
            <Badge variant="info" size="xs">
              {services.length} dịch vụ
            </Badge>
          </div>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Mỗi dãy trọ có bảng giá riêng. Đơn giá được chốt tại thời điểm tạo
            hóa đơn.
          </p>
        </div>

        <AddButton
          type="dịch vụ"
          onClick={() => handleOpenModal()}
          disabled={houses.length === 0}
        />
      </div>

      {error && (
        <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-3 text-sm text-[#e06c75]">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-md border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800 dark:bg-neutral-900">
        <SearchBar
          placeholder="Tìm theo tên dịch vụ..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          <select
            value={selectedHouse}
            onChange={(e) => setSelectedHouse(e.target.value)}
            className="cursor-pointer rounded-md border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-200"
          >
            <option value="all">Tất cả dãy trọ</option>
            {houses.map((house) => (
              <option key={house.id} value={house.id}>
                {house.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-md border border-gray-100 bg-white p-10 text-center text-sm text-gray-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-gray-400">
          Đang tải danh sách dịch vụ...
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="rounded-md border border-gray-100 bg-white p-10 text-center text-sm text-gray-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-gray-400">
          Chưa có dịch vụ nào. Nhấn "Thêm dịch vụ mới" để tạo bảng giá cho dãy
          trọ.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredServices.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onEdit={handleOpenModal}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <ServiceFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isEditing={Boolean(editingService)}
        formData={formData}
        setFormData={setFormData}
        houses={houses}
        onSubmit={handleSubmit}
        saving={saving}
      />
    </div>
  );
}
