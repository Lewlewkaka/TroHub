import React, { useState } from "react";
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
  FileText,
  ArrowRight,
} from "lucide-react";
import Modal from "../ui/Modal";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";
import Badge from "../ui/Badge";

const INITIAL_HOUSES = [
  {
    id: 1,
    name: "Nhà trọ Ninh Kiều 1",
    address: "Hẻm 132, Đường 3/2, Q. Ninh Kiều, TP. Cần Thơ",
    roomCount: 7,
    occupiedRooms: 5,
    maintenanceRooms: 1,
    createdAt: "12/05/2024",
    rules: [
      "Giữ trật tự sau 23h00",
      "Khách vãng lai phải đăng ký trước",
      "Không hút thuốc trong phòng",
    ],
  },
  {
    id: 2,
    name: "Nhà trọ Ninh Kiều 2",
    address: "Hẻm 132, Đường 3/2, Q. Ninh Kiều, TP. Cần Thơ",
    roomCount: 7,
    occupiedRooms: 4,
    maintenanceRooms: 1,
    createdAt: "20/08/2024",
    rules: [
      "Thanh toán tiền phòng trước ngày 05 hàng tháng",
      "Giữ gìn vệ sinh khu vực chung",
      "Không tự ý sửa chữa kết cấu phòng",
    ],
  },
  {
    id: 3,
    name: "Nhà trọ Nam Long",
    address: "KDC Nam Long, Q. Cái Răng, TP. Cần Thơ",
    roomCount: 6,
    occupiedRooms: 4,
    maintenanceRooms: 0,
    createdAt: "02/01/2025",
    rules: [
      "Tắt thiết bị điện khi ra khỏi phòng",
      "Không để xe trong hành lang",
      "Nuôi thú cưng cần thông báo trước",
    ],
  },
];

const getStats = (house) => {
  const roomCount = house.roomCount || 0;
  const occupied = house.occupiedRooms || 0;
  const maintenance = house.maintenanceRooms || 0;
  const empty = Math.max(0, roomCount - occupied - maintenance);
  const rate = roomCount ? Math.round((occupied / roomCount) * 100) : 0;
  return { empty, rate };
};

const EMPTY_FORM = {
  name: "",
  address: "",
  rules: "",
};

function StatCard({ icon: Icon, label, value, tone }) {
  const toneClass = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",
    emerald:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
    purple:
      "bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400",
    amber:
      "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
  };
  const valueClass = {
    blue: "text-gray-900 dark:text-white",
    emerald: "text-emerald-600 dark:text-emerald-400",
    purple: "text-purple-600 dark:text-purple-400",
    amber: "text-amber-600 dark:text-amber-400",
  };

  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${toneClass[tone]}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
          {label}
        </span>
        <h3 className={`text-lg font-bold ${valueClass[tone]}`}>{value}</h3>
      </div>
    </div>
  );
}

function HouseCard({ house, onEdit, onDelete, onViewRooms }) {
  const { empty, rate } = getStats(house);

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900 dark:hover:shadow-gray-950/60">
      <div>
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-gray-900 transition group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                {house.name}
              </h3>
              <p className="mt-0.5 flex items-start gap-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span className="line-clamp-2">{house.address}</span>
              </p>
            </div>
          </div>
          <Badge variant="success" size="xs" dot>
            Hoạt động
          </Badge>
        </div>

        {/* Số liệu phòng */}
        <div className="mb-4 grid grid-cols-3 gap-2 rounded-xl border border-gray-100 bg-gray-50 p-3 text-xs dark:border-gray-800 dark:bg-gray-800/60">
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-400">
              Tổng
            </span>
            <b className="text-sm text-gray-900 dark:text-white">
              {house.roomCount} phòng
            </b>
          </div>
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-400">
              Đang thuê
            </span>
            <b className="text-sm text-emerald-600 dark:text-emerald-400">
              {house.occupiedRooms}
            </b>
          </div>
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-400">
              Còn trống
            </span>
            <b className="text-sm text-amber-600 dark:text-amber-400">
              {empty}
            </b>
          </div>
        </div>

        {/* Tỷ lệ lấp đầy */}
        <div className="mb-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-medium text-gray-500 dark:text-gray-400">
              Tỷ lệ lấp đầy
            </span>
            <b className="text-gray-800 dark:text-gray-200">{rate}%</b>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${rate}%` }}
            />
          </div>
        </div>

        {/* Nội quy */}
        <div className="mb-4 flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400">
          <FileText className="h-3.5 w-3.5" />
          <span>{house.rules?.length || 0} nội quy · Tạo ngày {house.createdAt}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
        <button
          type="button"
          onClick={() => onViewRooms(house)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          Xem phòng
          <ArrowRight className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(house)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-blue-50 hover:text-blue-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-blue-950/50 dark:hover:text-blue-400"
          >
            <Edit2 className="h-3.5 w-3.5" />
            Sửa
          </button>
          <button
            type="button"
            onClick={() => onDelete(house.id, house.name)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Xóa
          </button>
        </div>
      </div>
    </div>
  );
}

export default function HouseManagePage() {
  const navigate = useNavigate();
  const [houses, setHouses] = useState(INITIAL_HOUSES);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'table'

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHouse, setEditingHouse] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const openAddModal = () => {
    setEditingHouse(null);
    setFormData(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (house) => {
    setEditingHouse(house);
    setFormData({
      name: house.name,
      address: house.address,
      rules: (house.rules || []).join("\n"),
    });
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.address.trim()) {
      alert("Vui lòng nhập tên dãy trọ và địa chỉ!");
      return;
    }

    const rules = formData.rules
      .split("\n")
      .map((r) => r.trim())
      .filter(Boolean);

    if (editingHouse) {
      setHouses((prev) =>
        prev.map((house) =>
          house.id === editingHouse.id
            ? { ...house, name: formData.name, address: formData.address, rules }
            : house
        )
      );
    } else {
      setHouses((prev) => [
        {
          id: Date.now(),
          name: formData.name,
          address: formData.address,
          roomCount: 0,
          occupiedRooms: 0,
          maintenanceRooms: 0,
          createdAt: new Date().toLocaleDateString("vi-VN"),
          rules,
        },
        ...prev,
      ]);
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa dãy trọ "${name}"?`)) {
      setHouses((prev) => prev.filter((house) => house.id !== id));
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
      const { empty } = getStats(house);
      acc.rooms += house.roomCount || 0;
      acc.occupied += house.occupiedRooms || 0;
      acc.empty += empty;
      return acc;
    },
    { rooms: 0, occupied: 0, empty: 0 }
  );

  return (
    <div className="space-y-6">
      {/* 1. HEADER */}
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
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Quản lý các dãy trọ trực thuộc và theo dõi tình trạng phòng
          </p>
        </div>

        <AddButton onClick={openAddModal}>Thêm dãy trọ</AddButton>
      </div>

      {/* 2. THỐNG KÊ */}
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

      {/* 3. TÌM KIẾM & CHẾ ĐỘ XEM */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-gray-800 dark:bg-gray-900">
        <SearchBar
          placeholder="Tìm theo tên dãy trọ hoặc địa chỉ..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="flex items-center gap-1 rounded-xl border border-gray-200/50 bg-gray-100 p-1 dark:border-gray-700 dark:bg-gray-800">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`rounded-lg p-2 text-xs font-semibold transition ${
              viewMode === "grid"
                ? "bg-white text-blue-600 shadow-sm dark:bg-gray-900 dark:text-blue-400"
                : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
            title="Xem dạng lưới"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`rounded-lg p-2 text-xs font-semibold transition ${
              viewMode === "table"
                ? "bg-white text-blue-600 shadow-sm dark:bg-gray-900 dark:text-blue-400"
                : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
            title="Xem dạng bảng"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 4. DANH SÁCH */}
      {filteredHouses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center dark:border-gray-700 dark:bg-gray-900">
          <Building2 className="mx-auto h-8 w-8 text-gray-300 dark:text-gray-600" />
          <p className="mt-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Không tìm thấy dãy trọ
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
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
              onViewRooms={() => navigate("/rooms")}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
            <thead>
              <tr className="border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:border-gray-800 dark:text-gray-500">
                <th className="px-4 py-3.5">Dãy trọ</th>
                <th className="px-3 py-3.5">Tổng phòng</th>
                <th className="px-3 py-3.5">Đang thuê</th>
                <th className="px-3 py-3.5">Còn trống</th>
                <th className="px-3 py-3.5">Lấp đầy</th>
                <th className="px-3 py-3.5">Nội quy</th>
                <th className="py-3.5 pr-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filteredHouses.map((house) => {
                const { empty, rate } = getStats(house);
                return (
                  <tr
                    key={house.id}
                    className="transition hover:bg-gray-50/70 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-gray-900 dark:text-white">
                        {house.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {house.address}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-gray-800 dark:text-gray-200">
                      {house.roomCount} phòng
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-emerald-600 dark:text-emerald-400">
                      {house.occupiedRooms}
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-amber-600 dark:text-amber-400">
                      {empty}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${rate}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-gray-600 dark:text-gray-300">
                          {rate}%
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-[11px]">
                      {house.rules?.length || 0} nội quy
                    </td>
                    <td className="py-3.5 pr-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => navigate("/rooms")}
                          className="rounded-lg p-1.5 text-gray-500 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-gray-800"
                          title="Xem phòng"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(house)}
                          className="rounded-lg p-1.5 text-gray-500 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-gray-800"
                          title="Sửa"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(house.id, house.name)}
                          className="rounded-lg p-1.5 text-gray-500 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-gray-800"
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

      {/* 5. MODAL THÊM / SỬA DÃY TRỌ */}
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
              className="rounded-xl px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700"
            >
              {editingHouse ? "Cập nhật" : "Tạo dãy trọ"}
            </button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Tên dãy trọ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="VD: Nhà trọ Ninh Kiều 1"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:bg-gray-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Địa chỉ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Số nhà, đường, phường, quận, thành phố..."
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:bg-gray-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Nội quy dãy trọ
            </label>
            <textarea
              rows={4}
              placeholder={"Mỗi dòng là một nội quy, ví dụ:\nGiữ trật tự sau 23h00\nKhông hút thuốc trong phòng"}
              value={formData.rules}
              onChange={(e) =>
                setFormData({ ...formData, rules: e.target.value })
              }
              className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:bg-gray-900"
            />
            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-gray-400">
              <FileText className="h-3 w-3" />
              Mỗi dòng sẽ được lưu thành một nội quy riêng.
            </p>
          </div>
        </form>
      </Modal>
    </div>
  );
}
