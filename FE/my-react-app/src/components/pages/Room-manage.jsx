import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Eye,
  Filter,
  Loader2,
  Sparkles,
} from "lucide-react";
import RoomCard from "../ui/Room-card";
import RoomQuickViewModal from "../ui/RoomQuickViewModal";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";
import Badge from "../ui/Badge";
import Modal from "../ui/Modal";
import api from "../util/api";
import { Trash2 } from "lucide-react";

const EMPTY_ROOM = {
  name: "",
  houseId: "",
  price: "",
  deposit: "",
  area: "",
  imageUrl: "",
};

export default function RoomsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const houseId = searchParams.get("houseId") || "";
  const [rooms, setRooms] = useState([]);
  const [houses, setHouses] = useState([]);
  const [quota, setQuota] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(EMPTY_ROOM);
  const [imageUrl, setImageUrl] = useState("");
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [previewRoom, setPreviewRoom] = useState(null);
  const [previewSummary, setPreviewSummary] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(null);
  const previewRequestRef = useRef(0);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Vui lòng chọn file ảnh!");
      return;
    }

    const uploadData = new FormData();
    uploadData.append("file", file);

    try {
      const data = await api.post("/api/upload", uploadData);
      const url = data.url;
      setImageUrl(url);
      setFormData({ ...formData, imageUrl: url });
    } catch (err) {
      setFormError(err?.message || "Không tải lên được ảnh");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const roomsEndpoint = houseId
          ? `/api/rooms/landlord_get_room?houseId=${encodeURIComponent(houseId)}`
          : "/api/rooms/landlord_get_room";
        const [roomsRes, housesRes, quotaRes] = await Promise.all([
          api.get(roomsEndpoint),
          api.get("/house/all"),
          api.get("/api/rooms/room_quota"),
        ]);

        const roomList = Array.isArray(roomsRes)
          ? roomsRes
          : roomsRes?.data || roomsRes?.rooms || [];

        setRooms(roomList);
        setHouses(Array.isArray(housesRes) ? housesRes : housesRes?.data || []);
        setQuota(quotaRes);
      } catch (err) {
        console.error("Lỗi tải danh sách phòng:", err);
        setError(err?.message || "Không tải được danh sách phòng");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [houseId]);

  const openAddModal = () => {
    setFormData({
      ...EMPTY_ROOM,
      houseId: houseId || houses[0]?.id || "",
    });
    setFormError(null);
    setIsModalOpen(true);

    api
      .get("/api/rooms/room_quota")
      .then((data) => setQuota(data))
      .catch(() => {});
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();

    if (!formData.houseId) {
      setFormError("Vui lòng chọn dãy trọ!");
      return;
    }
    if (!formData.name.trim()) {
      setFormError("Vui lòng nhập tên phòng!");
      return;
    }
    if (!formData.price || Number(formData.price) < 0) {
      setFormError("Vui lòng nhập giá thuê hợp lệ!");
      return;
    }
    if (!formData.deposit || Number(formData.deposit) < 0) {
      setFormError("Vui lòng nhập tiền cọc hợp lệ!");
      return;
    }

    const body = {
      name: formData.name.trim(),
      houseId: formData.houseId,
      price: Number(formData.price),
      deposit: Number(formData.deposit),
      area: formData.area ? Number(formData.area) : null,
      imageUrl: imageUrl || formData.imageUrl || undefined,
    };

    setSaving(true);
    setFormError(null);
    try {
      const created = await api.post("/api/rooms", body);
      const house = houses.find((item) => item.id === created.houseId);

      setRooms((prev) => {
        if (houseId && created.houseId !== houseId) return prev;
        return [{ ...created, houseName: house?.name }, ...prev];
      });
      setQuota((prev) =>
        prev
          ? {
              ...prev,
              usedRooms: prev.usedRooms + 1,
              canAdd: prev.usedRooms + 1 < prev.maxRooms,
            }
          : prev,
      );
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err?.message || "Không thêm được phòng");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm("Bạn có chắc muốn xóa phòng này? Phòng sẽ bị đóng và không còn hiển thị cho khách thuê.")) {
      return;
    }
    setDeletingId(roomId);
    try {
      await api.delete(`/api/rooms/${roomId}`);
      setRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, status: "FROZEN" } : r)));
      setError(null);
    } catch (err) {
      setError(err?.message || "Không xóa được phòng");
    } finally {
      setDeletingId(null);
    }
  };

  const openRoomPreview = async (room) => {
    previewRequestRef.current += 1;
    const requestId = previewRequestRef.current;

    setPreviewRoom(room);
    setPreviewSummary(null);
    setPreviewError(null);
    setPreviewLoading(true);

    try {
      const data = await api.get(`/api/rooms/${room.id}/quick-view`);
      if (requestId === previewRequestRef.current) setPreviewSummary(data);
    } catch (err) {
      if (requestId === previewRequestRef.current) {
        setPreviewError(err?.message || "Không tải được thông tin phòng");
      }
    } finally {
      if (requestId === previewRequestRef.current) setPreviewLoading(false);
    }
  };

  const closeRoomPreview = () => {
    previewRequestRef.current += 1;
    setPreviewRoom(null);
    setPreviewSummary(null);
    setPreviewError(null);
    setPreviewLoading(false);
  };

  const activeHouse = houseId
    ? houses.find((house) => house.id === houseId)
    : null;

  const filteredRooms = rooms.filter((room) => {
    const name = (room.name ?? room.room_number ?? "").toLowerCase();
    const houseName = (room.houseName ?? room.house_name ?? "").toLowerCase();
    const q = searchTerm.toLowerCase();

    const matchesSearch = name.includes(q) || houseName.includes(q);
    const matchesStatus =
      statusFilter === "all" || room.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
              Quản lý phòng
            </h1>
            <Badge
              variant={!quota ? "neutral" : quota.canAdd ? "info" : "danger"}
              size="xs"
            >
              {quota
                ? `${quota.usedRooms}/${quota.maxRooms} phòng`
                : "Đang tải gói"}
            </Badge>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {houseId
              ? `Danh sách phòng thuộc dãy ${
                  activeHouse?.name || "đang chọn"
                }`
              : "Danh sách tất cả các phòng thuộc hệ thống nhà trọ"}
            {quota?.packageName ? ` · ${quota.packageName}` : ""}
          </p>
        </div>
        <AddButton
          type="phòng"
          onClick={openAddModal}
          disabled={quota !== null && !quota.canAdd}
        />
      </div>

      {houseId && (
        <div className="flex flex-col gap-2 rounded-md border border-[#61afef]/30 bg-[#61afef]/10 px-4 py-3 text-xs text-[#2b6cb0] dark:text-[#61afef] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2 sm:items-center">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
            <span>
              Đang lọc theo dãy:{" "}
              <span className="font-bold">
                {activeHouse?.name || "Đang tải..."}
              </span>
              {activeHouse?.address ? ` · ${activeHouse.address}` : ""}
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate("/room-types")}
            className="inline-flex shrink-0 items-center gap-1.5 self-start font-semibold transition hover:underline sm:self-auto cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại Dãy nhà trọ
          </button>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-md bg-white dark:bg-neutral-900 p-4 border border-neutral-100 dark:border-neutral-800 shadow-sm">
        <SearchBar
          placeholder="Tìm theo số phòng hoặc tên nhà..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-neutral-600 dark:text-neutral-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-neutral-200 dark:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800 px-3 py-2 text-sm text-neutral-700 dark:text-neutral-200 outline-none focus:border-[#61afef] focus:bg-white dark:focus:bg-neutral-900 transition cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="EMPTY">Còn trống</option>
            <option value="RENTED">Đã cho thuê</option>
            <option value="MAINTENANCE">Đang bảo trì</option>
            <option value="EMPTY_FROZEN">Tạm đóng · Trống</option>
            <option value="RENTED_FROZEN">Tạm đóng · Đang thuê</option>
            <option value="MAINTENANCE_FROZEN">Tạm đóng · Bảo trì</option>
            <option value="FROZEN">Đã đóng</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12 text-neutral-600 dark:text-neutral-500">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Đang tải...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-md bg-[#e06c75]/10 dark:bg-[#e06c75]/20 p-4 text-sm text-[#e06c75]">
          {error}
        </div>
      )}

      {!loading && !error && filteredRooms.length === 0 && (
        <div className="rounded-md bg-neutral-50 dark:bg-neutral-800/50 p-8 text-center text-sm text-neutral-600 dark:text-neutral-400">
          Không có phòng nào
          {houseId ? " trong dãy này" : ""}
          {statusFilter !== "all" ? " ở trạng thái này" : ""}.
        </div>
      )}

      {!loading && !error && filteredRooms.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredRooms.map((room) => (
            <RoomCard
              key={room.id}
              room={{
                ...room,
                room_number: room.name ?? room.room_number,
                house_name: room.houseName ?? room.house_name,
              }}
              actionButton={
                <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
                  <button
                    type="button"
                    onClick={() => openRoomPreview(room)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-700 transition hover:text-neutral-900 cursor-pointer dark:text-neutral-300 dark:hover:text-white"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Chi tiết</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/rooms-info/${room.id}`)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#61afef] transition hover:scale-105 cursor-pointer"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Chế độ xem</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRoom(room.id)}
                    disabled={deletingId === room.id}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#e06c75] transition hover:text-[#c0392b] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {deletingId === room.id ? (
                      <span className="animate-pulse">Đang xóa...</span>
                    ) : (
                      <>
                        <Trash2 className="w-3 h-3" />
                        <span>Xóa</span>
                      </>
                    )}
                  </button>
                </div>
              }
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Thêm phòng mới"
        description="Chọn dãy trọ và nhập thông tin phòng"
        maxWidth="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="rounded-md px-4 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="room-form"
              disabled={saving || (quota !== null && !quota.canAdd)}
              className="rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
            >
              {saving ? "Đang lưu..." : "Tạo phòng"}
            </button>
          </>
        }
      >
        <form id="room-form" onSubmit={handleCreateRoom} className="space-y-4">
          {quota && (
            <div
              className={`rounded-md border px-3.5 py-3 text-xs ${
                quota.canAdd
                  ? "border-[#61afef]/30 bg-[#61afef]/10 text-[#61afef]"
                  : "border-[#e06c75]/30 bg-[#e06c75]/10 text-[#e06c75]"
              }`}
            >
              <p className="font-semibold">
                {quota.packageName || "Chưa có gói dịch vụ"}
              </p>
              <p className="mt-0.5">
                Đã dùng {quota.usedRooms}/{quota.maxRooms} phòng
              </p>
              {!quota.canAdd && (
                <p className="mt-1">
                  Bạn đã đạt giới hạn phòng của gói. Nâng cấp gói để thêm phòng.
                </p>
              )}
            </div>
          )}

          {formError && (
            <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-3 py-2 text-xs font-semibold text-[#e06c75]">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Dãy trọ <span className="text-[#e06c75]">*</span>
            </label>
            <select
              required
              value={formData.houseId}
              onChange={(e) =>
                setFormData({ ...formData, houseId: e.target.value })
              }
              className="w-full cursor-pointer rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
            >
              <option value="">Chọn dãy trọ</option>
              {houses.map((house) => (
                <option key={house.id} value={house.id}>
                  {house.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Ảnh phòng
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 cursor-pointer"
            />
            {imageUrl && (
              <div className="mt-3 rounded-md border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800/50">
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="w-32 h-32 rounded-md object-cover"
                />
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Ảnh đã chọn
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Tên phòng <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="VD: P.101"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Giá thuê (VNĐ) <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                placeholder="VD: 3000000"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Tiền cọc (VNĐ) <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                placeholder="VD: 3000000"
                value={formData.deposit}
                onChange={(e) =>
                  setFormData({ ...formData, deposit: e.target.value })
                }
                className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Diện tích (m²)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                placeholder="VD: 25"
                value={formData.area}
                onChange={(e) =>
                  setFormData({ ...formData, area: e.target.value })
                }
                className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
              />
            </div>
          </div>
        </form>
      </Modal>

      {previewRoom && (
        <RoomQuickViewModal
          room={previewRoom}
          summary={previewSummary}
          loading={previewLoading}
          error={previewError}
          onClose={closeRoomPreview}
        />
      )}
    </div>
  );
}
