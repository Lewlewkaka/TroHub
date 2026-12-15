import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  LayoutGrid,
  List,
  Edit2,
  Trash2,
  MapPin,
  DoorOpen,
  Users,
  KeyRound,
  ArrowRight,
  Loader2,
} from "lucide-react";
import Modal from "../ui/Modal";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";
import Badge from "../ui/Badge";
import HouseCard from "../ui/HouseCard";
import { getHouseStats } from "../util/houseStats";
import api from "../util/api";

const EMPTY_FORM = {
  name: "",
  address: "",
};

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : null;

const mapHouse = (house) => ({
  ...house,
  roomCount: Number(house.roomCount) || 0,
  occupiedRooms: Number(house.occupiedRooms) || 0,
  maintenanceRooms: Number(house.maintenanceRooms) || 0,
  emptyRooms: Number(house.emptyRooms) || 0,
  monthlyRevenue: Number(house.monthlyRevenue) || 0,
  createdAt: formatDate(house.createdAt) || "—",
  updatedAt: formatDate(house.updatedAt),
});

function StatCard({ icon: Icon, label, value, tone }) {
  const valueClass = {
    blue: "text-gray-900 dark:text-white",
    emerald: "text-[#2f7d32] dark:text-[#98c379]",
    purple: "text-[#8e44ad] dark:text-[#c678dd]",
    amber: "text-[#9a6700] dark:text-[#e5c07b]",
  };

  return (
    <div className="rounded-md border border-gray-100 bg-white p-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-medium text-gray-600 dark:text-gray-500">
            {label}
          </span>
          <h3 className={`mt-1 text-base font-bold ${valueClass[tone]}`}>
            {value}
          </h3>
        </div>
        <Icon
          className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
          strokeWidth={1.6}
        />
      </div>
    </div>
  );
}

export default function HouseManagePage() {
  const navigate = useNavigate();
  const [houses, setHouses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHouse, setEditingHouse] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHouses = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get("/house/all");
        const list = Array.isArray(res) ? res : res?.data || [];
        setHouses(list.map(mapHouse));
      } catch (err) {
        setError(err?.message || "Không tải được danh sách dãy trọ");
      } finally {
        setLoading(false);
      }
    };

    fetchHouses();
  }, []);

  const openAddModal = () => {
    setEditingHouse(null);
    setFormData(EMPTY_FORM);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (house) => {
    setEditingHouse(house);
    setFormData({
      name: house.name,
      address: house.address,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.address.trim()) {
      setFormError("Vui lòng nhập tên dãy trọ và địa chỉ!");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const body = {
        name: formData.name.trim(),
        address: formData.address.trim(),
      };

      if (editingHouse) {
        const updated = await api.put(`/house/${editingHouse.id}`, body);
        setHouses((prev) =>
          prev.map((house) =>
            house.id === updated.id
              ? { ...house, name: updated.name, address: updated.address }
              : house,
          ),
        );
      } else {
        const created = await api.post("/house", body);
        setHouses((prev) => [mapHouse(created), ...prev]);
      }

      setIsModalOpen(false);
    } catch (err) {
      setFormError(err?.message || "Không lưu được dãy trọ");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa dãy trọ "${name}"?`)) {
      return;
    }
    try {
      await api.delete(`/house/${id}`);
      setHouses((prev) => prev.filter((house) => house.id !== id));
    } catch (err) {
      setError(err?.message || "Không xóa được dãy trọ");
    }
  };

  const filteredHouses = houses.filter((house) => {
    const keyword = searchTerm.toLowerCase();
    return (
      house.name.toLowerCase().includes(keyword) ||
      house.address.toLowerCase().includes(keyword)
    );
  });

  const totals = houses.reduce(
    (acc, house) => {
      const { empty } = getHouseStats(house);
      acc.rooms += house.roomCount || 0;
      acc.occupied += house.occupiedRooms || 0;
      acc.empty += empty;
      return acc;
    },
    { rooms: 0, occupied: 0, empty: 0 },
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Dãy nhà trọ
            </h1>
            <Badge variant="info" size="xs">
              {houses.length} dãy
            </Badge>
          </div>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Quản lý các dãy trọ trực thuộc và theo dõi tình trạng phòng
          </p>
        </div>

        <AddButton onClick={openAddModal}>Thêm dãy trọ</AddButton>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Building2}
          label="Tổng dãy trọ"
          value={`${houses.length} dãy`}
          tone="blue"
        />
        <StatCard
          icon={DoorOpen}
          label="Tổng số phòng"
          value={`${totals.rooms} phòng`}
          tone="purple"
        />
        <StatCard
          icon={Users}
          label="Phòng đang thuê"
          value={`${totals.occupied} phòng`}
          tone="emerald"
        />
        <StatCard
          icon={KeyRound}
          label="Phòng còn trống"
          value={`${totals.empty} phòng`}
          tone="amber"
        />
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-md border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-neutral-800 dark:bg-neutral-900">
        <SearchBar
          placeholder="Tìm theo tên dãy trọ hoặc địa chỉ..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="flex items-center gap-1 rounded-md border border-gray-200/50 bg-gray-100 p-1 dark:border-neutral-700 dark:bg-neutral-800">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`rounded-md p-2 text-xs font-semibold transition ${
              viewMode === "grid"
                ? "bg-white text-[#2b6cb0] shadow-sm dark:bg-neutral-900 dark:text-[#61afef]"
                : "text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
            title="Xem dạng lưới"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`rounded-md p-2 text-xs font-semibold transition ${
              viewMode === "table"
                ? "bg-white text-[#2b6cb0] shadow-sm dark:bg-neutral-900 dark:text-[#61afef]"
                : "text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
            title="Xem dạng bảng"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-md border border-gray-100 bg-white py-16 text-sm text-gray-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-gray-400">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Đang tải danh sách dãy trọ...
        </div>
      ) : error ? (
        <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-8 text-center">
          <p className="text-sm font-semibold text-[#e06c75]">
            {error}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-3 rounded-md bg-[#e06c75] px-4 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-[#e06c75]/85"
          >
            Thử lại
          </button>
        </div>
      ) : filteredHouses.length === 0 ? (
        <div className="rounded-md border border-dashed border-gray-200 bg-white p-12 text-center dark:border-neutral-700 dark:bg-neutral-900">
          <Building2 className="mx-auto h-8 w-8 text-gray-600 dark:text-gray-600" />
          <p className="mt-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Không tìm thấy dãy trọ
          </p>
          <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
            Thử từ khóa khác hoặc thêm dãy trọ mới.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredHouses.map((house) => (
            <HouseCard
              key={house.id}
              house={house}
              onEdit={openEditModal}
              onDelete={handleDelete}
              onViewRooms={(selectedHouse) =>
                navigate(`/rooms?houseId=${selectedHouse.id}`)
              }
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-gray-100 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
          <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
            <thead>
              <tr className="border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:border-neutral-800 dark:text-gray-500">
                <th className="px-4 py-3.5">Dãy trọ</th>
                <th className="px-3 py-3.5">Tổng phòng</th>
                <th className="px-3 py-3.5">Đang thuê</th>
                <th className="px-3 py-3.5">Còn trống</th>
                <th className="px-3 py-3.5">Lấp đầy</th>
                <th className="px-3 py-3.5">Bảo trì</th>
                <th className="py-3.5 pr-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {filteredHouses.map((house) => {
                const { empty, rate } = getHouseStats(house);
                return (
                  <tr
                    key={house.id}
                    className="transition hover:bg-gray-50/70 dark:hover:bg-neutral-800/50"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-gray-900 dark:text-white">
                        {house.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-600 dark:text-gray-400">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {house.address}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-gray-800 dark:text-gray-200">
                      {house.roomCount} phòng
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-[#98c379]">
                      {house.occupiedRooms}
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-[#e5c07b]">
                      {empty}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-100 dark:bg-neutral-800">
                          <div
                            className="h-full rounded-full bg-[#98c379]"
                            style={{ width: `${rate}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-gray-600 dark:text-gray-300">
                          {rate}%
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-[#e06c75]">
                      {house.maintenanceRooms || 0}
                    </td>
                    <td className="py-3.5 pr-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/rooms?houseId=${house.id}`)}
                          className="rounded-md p-1.5 text-gray-600 dark:text-gray-400 transition hover:scale-110 hover:bg-gray-100 dark:hover:bg-neutral-800"
                          title="Xem phòng"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(house)}
                          className="rounded-md p-1.5 text-gray-600 dark:text-gray-400 transition hover:scale-110 hover:bg-gray-100 dark:hover:bg-neutral-800"
                          title="Sửa"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(house.id, house.name)}
                          className="rounded-md p-1.5 text-gray-600 dark:text-gray-400 transition hover:bg-[#e06c75]/20 hover:text-[#e06c75]/80 dark:hover:bg-neutral-800"
                          title="Xóa"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingHouse ? "Chỉnh sửa dãy trọ" : "Thêm dãy trọ mới"}
        description={
          editingHouse
            ? "Cập nhật thông tin dãy trọ đang quản lý"
            : "Tạo dãy trọ mới trực thuộc tài khoản của bạn"
        }
        maxWidth="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="rounded-md px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-neutral-800"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
            >
              {saving
                ? "Đang lưu..."
                : editingHouse
                ? "Cập nhật"
                : "Tạo dãy trọ"}
            </button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-3 py-2 text-xs font-semibold text-[#e06c75]">
              {formError}
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Tên dãy trọ <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="VD: Nhà trọ Ninh Kiều 1"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#61afef] focus:bg-white dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100 dark:focus:bg-neutral-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Địa chỉ <span className="text-[#e06c75]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Số nhà, đường, phường, quận, thành phố..."
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              className="w-full rounded-md border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#61afef] focus:bg-white dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-100 dark:focus:bg-neutral-900"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
