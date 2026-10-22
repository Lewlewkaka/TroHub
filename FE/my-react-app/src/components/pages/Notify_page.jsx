import React, { useState, useMemo, useEffect } from "react";
import { Bell, Search, CheckCheck } from "lucide-react";
import AnnouncementCard from "../ui/NoytifyBoard";
import Modal from "../ui/Modal";
import AddButton from "../ui/Add_button";
import appClient from "../services/api";

// Hàm lấy Token
const getToken = () => {
  const u = localStorage.getItem("trohub_user");
  return u ? JSON.parse(u)?.access_token : null;
};

// Map từ type của BE sang scope hiển thị của UI
const SCOPE_OPTIONS = [
  { value: "THÔNG BÁO", label: "Thông báo chung", type: "ANNOUNCEMENT" },
  { value: "HỆ THỐNG", label: "Hệ thống", type: "SYSTEM" },
  { value: "THANH TOÁN", label: "Thanh toán", type: "BILLING" },
  { value: "HỖ TRỢ", label: "Hỗ trợ", type: "TICKET" },
];

const TYPE_TO_SCOPE = {
  ANNOUNCEMENT: "THÔNG BÁO",
  SYSTEM: "HỆ THỐNG",
  BILLING: "THANH TOÁN",
  TICKET: "HỖ TRỢ",
};

// Hàm biến đổi data từ BE (phẳng) sang UI (lồng nhau)
const mapData = (item) => ({
  id: item.id,
  header: {
    scope: TYPE_TO_SCOPE[item.type] || "THÔNG BÁO",
    title: item.title,
  },
  content: item.content,
  footer: {
    senderName: item.senderName || "Hệ thống",
    createdAt: item.createdAt
      ? new Date(item.createdAt).toLocaleString("vi-VN")
      : "Vừa xong",
  },
  isRead: item.isRead,
  type: item.type,
});

const INITIAL_FORM = {
  scope: "THÔNG BÁO",
  title: "",
  content: "",
  type: "ANNOUNCEMENT",
  receiverIds: [], // Mảng ID người nhận
};

const TABS = [
  { id: "ALL", label: "Tất cả" },
  { id: "UNREAD", label: "Chưa đọc" },
  { id: "READ", label: "Đã đọc" },
];

export default function NotificationPage() {
  const [notifications, setNotifications] = useState([]);
  const [recipients, setRecipients] = useState([]); // Danh sách người có thể gửi
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  // ============================================================
  // 1. FETCH DATA TỪ API
  // ============================================================
  const fetchNotifications = async () => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await appClient.get("/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Map dữ liệu BE trả về thành dạng UI cần
      setNotifications(res.data.map(mapData));
    } catch (err) {
      console.error("Lỗi tải thông báo:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecipients = async () => {
    const token = getToken();
    if (!token) return;

    try {
      const res = await appClient.get("/notifications/recipients", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRecipients(res.data.recipients || []);
    } catch (err) {
      console.error("Lỗi tải danh sách người nhận:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    fetchRecipients();
  }, []);

  // ============================================================
  // 2. CÁC HÀM XỬ LÝ LOGIC (Đã nối API)
  // ============================================================
  const counts = useMemo(
    () => ({
      ALL: notifications.length,
      UNREAD: notifications.filter((n) => !n.isRead).length,
      READ: notifications.filter((n) => n.isRead).length,
    }),
    [notifications],
  );

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (activeTab === "UNREAD" && n.isRead) return false;
      if (activeTab === "READ" && !n.isRead) return false;

      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        return (
          n.header?.title?.toLowerCase().includes(q) ||
          n.content?.toLowerCase().includes(q) ||
          n.footer?.senderName?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [notifications, activeTab, searchTerm]);

  const handleMarkAllRead = async () => {
    // Optimistic Update (Cập nhật UI ngay cho mượt)
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));

    // Gọi API ngầm
    const token = getToken();
    try {
      await appClient.patch(
        "/notifications/read-all",
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleClickCard = async (item) => {
    // 1. Cập nhật UI ngay
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)),
    );
    setSelectedNotif({ ...item, isRead: true });

    // 2. Gọi API nếu trước đó chưa đọc
    if (!item.isRead) {
      const token = getToken();
      try {
        await appClient.patch(
          `/notifications/${item.id}/read`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleCreateNotification = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) return;
    if (formData.receiverIds.length === 0) {
      alert("Vui lòng chọn ít nhất 1 người nhận!");
      return;
    }

    const token = getToken();
    try {
      const res = await appClient.post(
        "/notifications",
        {
          title: formData.title.trim(),
          content: formData.content.trim(),
          type: formData.type,
          receiverIds: formData.receiverIds,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (res.status === 201) {
        alert("Đã gửi thông báo thành công!");
        setFormData(INITIAL_FORM);
        setIsAddModalOpen(false);
        fetchNotifications(); // Tải lại danh sách
      } else {
        alert("Lỗi khi gửi thông báo!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Hàm chọn/bỏ chọn người nhận
  const toggleReceiver = (id) => {
    setFormData((prev) => {
      const isSelected = prev.receiverIds.includes(id);
      return {
        ...prev,
        receiverIds: isSelected
          ? prev.receiverIds.filter((rid) => rid !== id)
          : [...prev.receiverIds, id],
      };
    });
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-gray-500">
        Đang tải thông báo...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Thông báo
            </h1>
            {counts.UNREAD > 0 && (
              <span className="rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-600 border border-blue-100 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-800">
                {counts.UNREAD} chưa đọc
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Tất cả thông báo từ hệ thống, chủ trọ và các yêu cầu hỗ trợ
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <AddButton onClick={() => setIsAddModalOpen(true)}>
            Thêm thông báo
          </AddButton>

          {counts.UNREAD > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 cursor-pointer"
            >
              <CheckCheck className="h-4 w-4" />
              Đánh dấu tất cả đã đọc
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/60 bg-slate-100/80 p-1 dark:border-neutral-800 dark:bg-neutral-800/60">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                activeTab === tab.id
                  ? "bg-white text-slate-900 shadow-sm ring-1 ring-black/5 dark:bg-neutral-900 dark:text-white dark:ring-white/10"
                  : "text-slate-500 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-200"
              }`}
            >
              {tab.label}
              <span
                className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  activeTab === tab.id
                    ? "bg-slate-100 text-slate-700 dark:bg-neutral-800 dark:text-neutral-300"
                    : "bg-white text-slate-400 dark:bg-neutral-900 dark:text-neutral-500"
                }`}
              >
                {counts[tab.id] || 0}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm theo tiêu đề, người gửi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 outline-none transition focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-800 dark:bg-neutral-900 dark:text-slate-200"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => handleClickCard(item)}
              className={`cursor-pointer transition-all ${
                !item.isRead
                  ? "ring-2 ring-blue-100 rounded-2xl dark:ring-blue-900/30"
                  : ""
              }`}
            >
              <AnnouncementCard item={item} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white p-12 text-center dark:border-neutral-800 dark:bg-neutral-900">
          <Bell className="mb-3 h-12 w-12 text-gray-300 dark:text-gray-600" />
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">
            Không có thông báo nào
          </h3>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            {searchTerm
              ? "Thử tìm với từ khóa khác"
              : activeTab === "UNREAD"
                ? "Bạn đã đọc hết thông báo rồi 🎉"
                : "Hiện tại chưa có thông báo nào"}
          </p>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL THÊM THÔNG BÁO MỚI */}
      {/* ============================================================ */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setFormData(INITIAL_FORM);
        }}
        title="Tạo thông báo mới"
        description="Gửi thông báo hoặc bản tin mới đến các thành viên trong hệ thống"
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setFormData(INITIAL_FORM);
              }}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 cursor-pointer dark:text-gray-400 dark:hover:bg-gray-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="add-notification-form"
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700 cursor-pointer"
            >
              Đăng thông báo
            </button>
          </>
        }
      >
        <form
          id="add-notification-form"
          onSubmit={handleCreateNotification}
          className="space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Phân loại thông báo <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.scope}
              onChange={(e) => {
                const selected = SCOPE_OPTIONS.find(
                  (opt) => opt.value === e.target.value,
                );
                setFormData({
                  ...formData,
                  scope: e.target.value,
                  type: selected?.type || "ANNOUNCEMENT",
                });
              }}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 cursor-pointer"
            >
              {SCOPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value} ({opt.label})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Tiêu đề thông báo <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="VD: Cắt nước sửa đường ống, Thu tiền phòng..."
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>

          {/* CHỌN NGƯỜI NHẬN (MỚI THÊM) */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Người nhận <span className="text-red-500">*</span>
            </label>
            <div className="max-h-32 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-2 dark:border-gray-700 dark:bg-gray-800">
              {recipients.length === 0 ? (
                <p className="text-xs text-gray-500">
                  Không có người nhận nào.
                </p>
              ) : (
                recipients.map((r) => (
                  <label
                    key={r.id}
                    className="flex items-center gap-2 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={formData.receiverIds.includes(r.id)}
                      onChange={() => toggleReceiver(r.id)}
                      className="rounded border-gray-300 text-blue-600"
                    />
                    <span className="text-sm text-gray-800 dark:text-gray-200">
                      {r.name} {r.roomName ? `(${r.roomName})` : ""}
                    </span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
              Nội dung thông báo <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              placeholder="Nhập nội dung chi tiết cần thông báo đến cư dân / người thuê..."
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 resize-none"
            />
          </div>
        </form>
      </Modal>

      {/* ============================================================ */}
      {/* MODAL XEM CHI TIẾT */}
      {/* ============================================================ */}
      <Modal
        isOpen={!!selectedNotif}
        onClose={() => setSelectedNotif(null)}
        title={selectedNotif?.header?.title || "Chi tiết thông báo"}
        description={`${selectedNotif?.header?.scope || ""} • ${selectedNotif?.footer?.createdAt || ""}`}
        maxWidth="max-w-lg"
        footer={
          <button
            type="button"
            onClick={() => setSelectedNotif(null)}
            className="rounded-xl bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 cursor-pointer"
          >
            Đóng
          </button>
        }
      >
        {selectedNotif && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-neutral-800/50">
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">
                Người gửi
              </p>
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                {selectedNotif.footer?.senderName || "Hệ thống"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">
                Nội dung
              </p>
              <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 whitespace-pre-line">
                {selectedNotif.content}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
