import React, { useEffect, useState } from "react";
import { CheckCheck, Loader2 } from "lucide-react";
import AddButton from "../ui/Add_button";
import NotifyStats from "../notify/NotifyStats";
import NotifyList from "../notify/NotifyList";
import { NotifyAddModal, NotifyDetailModal } from "../notify/NotifyModals";
import { INITIAL_FORM, mapNotification } from "../notify/notifyData";
import { getCurrentUser } from "../util/currentUser";
import api from "../util/api";

export default function NotificationPage() {
  const [notifications, setNotifications] = useState([]);
  const [recipients, setRecipients] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);

  const currentUser = getCurrentUser();
  const currentUserId = currentUser?.id || null;

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState(null);
  const [sending, setSending] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications", { params: { scope: "all" } });
      const list = Array.isArray(res) ? res : res?.data || [];
      setNotifications(list.map(mapNotification));
    } catch (err) {
      console.error("Lỗi tải thông báo:", err);
    }
  };

  useEffect(() => {
    api
      .get("/notifications", { params: { scope: "all" } })
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.data || [];
        setNotifications(list.map(mapNotification));
      })
      .catch((err) => console.error("Lỗi tải thông báo:", err))
      .finally(() => setLoading(false));

    api
      .get("/notifications/recipients")
      .then((res) => setRecipients(res.recipients || []))
      .catch((err) => console.error("Lỗi tải người nhận:", err));
  }, []);

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));

    try {
      await api.patch("/notifications/read-all", {});
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectNotification = async (item) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === item.id ? { ...notif, isRead: true } : notif,
      ),
    );
    setSelectedNotif({ ...item, isRead: true });

    if (!item.isRead) {
      try {
        await api.patch(`/notifications/${item.id}/read`, {});
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleOpenAddModal = () => {
    setFormData(INITIAL_FORM);
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    setFormData(INITIAL_FORM);
    setFormError(null);
  };

  const updateForm = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const toggleReceiver = (id) => {
    const isSelected = formData.receiverIds.includes(id);

    if (isSelected) {
      setFormData({
        ...formData,
        receiverIds: formData.receiverIds.filter(
          (receiverId) => receiverId !== id,
        ),
      });
      return;
    }

    setFormData({
      ...formData,
      receiverIds: [...formData.receiverIds, id],
    });
  };

  const toggleAllRecipients = () => {
    const allSelected =
      recipients.length > 0 &&
      formData.receiverIds.length === recipients.length;

    setFormData({
      ...formData,
      receiverIds: allSelected ? [] : recipients.map((receiver) => receiver.id),
    });
  };

  const handleCreateNotification = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.content.trim()) {
      setFormError("Vui lòng nhập tiêu đề và nội dung thông báo.");
      return;
    }

    if (formData.receiverIds.length === 0) {
      setFormError("Vui lòng chọn ít nhất một người nhận.");
      return;
    }

    setSending(true);
    setFormError(null);

    try {
      await api.post("/notifications", {
        title: formData.title.trim(),
        content: formData.content.trim(),
        type: formData.type,
        receiverIds: formData.receiverIds,
      });

      handleCloseAddModal();
      fetchNotifications();
    } catch (err) {
      setFormError(err?.message || "Không gửi được thông báo.");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#61afef]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
              Thông báo Admin
            </h1>
            <span className="rounded border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400">
              Quản trị
            </span>
            {unreadCount > 0 && (
              <span className="rounded-md border border-[#61afef]/30 bg-[#61afef]/10 px-2.5 py-0.5 text-xs font-semibold text-[#2b6cb0] dark:text-[#61afef]">
                {unreadCount} chưa đọc
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Theo dõi và gửi thông báo đến toàn bộ hệ thống
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <AddButton onClick={handleOpenAddModal}>Thêm thông báo</AddButton>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-neutral-100 px-4 py-2.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
            >
              <CheckCheck className="h-4 w-4" />
              Đánh dấu tất cả đã đọc
            </button>
          )}
        </div>
      </div>

      <NotifyStats notifications={notifications} />

      <NotifyList
        notifications={notifications}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        searchTerm={searchTerm}
        onChangeSearch={setSearchTerm}
        onSelect={handleSelectNotification}
        currentUserId={currentUserId}
      />

      <NotifyAddModal
        isOpen={isAddModalOpen}
        onClose={handleCloseAddModal}
        formData={formData}
        onUpdateForm={updateForm}
        recipients={recipients}
        onToggleReceiver={toggleReceiver}
        onToggleAll={toggleAllRecipients}
        formError={formError}
        sending={sending}
        onSubmit={handleCreateNotification}
      />

      <NotifyDetailModal
        notification={selectedNotif}
        onClose={() => setSelectedNotif(null)}
      />
    </div>
  );
}
