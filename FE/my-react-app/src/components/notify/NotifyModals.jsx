import React from "react";
import { Bell } from "lucide-react";
import Modal from "../ui/Modal";
import { SCOPE_OPTIONS, getTypeInfo } from "./notifyData";

export function NotifyAddModal({
  isOpen,
  onClose,
  formData,
  onUpdateForm,
  recipients,
  onToggleReceiver,
  onToggleAll,
  formError,
  sending,
  onSubmit,
}) {
  const allSelected =
    recipients.length > 0 &&
    formData.receiverIds.length === recipients.length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo thông báo mới"
      description="Gửi thông báo đến các thành viên trong hệ thống"
      maxWidth="max-w-lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md px-4 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            Hủy
          </button>

          <button
            type="submit"
            form="add-notification-form"
            disabled={sending}
            className="cursor-pointer rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-neutral-800 disabled:opacity-50 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
          >
            {sending ? "Đang gửi..." : "Đăng thông báo"}
          </button>
        </>
      }
    >
      <form
        id="add-notification-form"
        onSubmit={onSubmit}
        className="space-y-4"
      >
        {formError && (
          <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-3 py-2 text-xs font-semibold text-[#c0392b] dark:text-[#e06c75]">
            {formError}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Phân loại <span className="text-[#e06c75]">*</span>
          </label>
          <select
            value={formData.type}
            onChange={(e) => onUpdateForm("type", e.target.value)}
            className="w-full cursor-pointer rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
          >
            {SCOPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Tiêu đề <span className="text-[#e06c75]">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="VD: Cắt nước sửa đường ống, Thu tiền phòng..."
            value={formData.title}
            onChange={(e) => onUpdateForm("title", e.target.value)}
            className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Người nhận <span className="text-[#e06c75]">*</span>
            </label>
            {recipients.length > 0 && (
              <button
                type="button"
                onClick={onToggleAll}
                className="cursor-pointer text-[11px] font-semibold text-[#2b6cb0] hover:underline dark:text-[#61afef]"
              >
                {allSelected ? "Bỏ chọn tất cả" : "Chọn tất cả"}
              </button>
            )}
          </div>

          <div className="max-h-40 overflow-y-auto rounded-md border border-neutral-200 bg-neutral-50 p-2 dark:border-neutral-700 dark:bg-neutral-800">
            {recipients.length === 0 ? (
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                Không có người nhận nào.
              </p>
            ) : (
              recipients.map((receiver) => (
                <label
                  key={receiver.id}
                  className="flex cursor-pointer items-center gap-2 rounded p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                >
                  <input
                    type="checkbox"
                    checked={formData.receiverIds.includes(receiver.id)}
                    onChange={() => onToggleReceiver(receiver.id)}
                    className="rounded border-neutral-300 text-[#2b6cb0] dark:text-[#61afef]"
                  />
                  <span className="min-w-0 text-sm text-neutral-800 dark:text-neutral-200">
                    <span className="font-medium">{receiver.name}</span>
                    {(receiver.roomName || receiver.houseName) && (
                      <span className="ml-1 text-xs text-neutral-600 dark:text-neutral-400">
                        {[receiver.roomName, receiver.houseName]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                  </span>
                </label>
              ))
            )}
          </div>

          <p className="mt-1.5 text-[11px] text-neutral-600 dark:text-neutral-400">
            Đã chọn {formData.receiverIds.length}/{recipients.length} người nhận
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Nội dung <span className="text-[#e06c75]">*</span>
          </label>
          <textarea
            required
            rows={4}
            placeholder="Nhập nội dung chi tiết cần thông báo..."
            value={formData.content}
            onChange={(e) => onUpdateForm("content", e.target.value)}
            className="w-full resize-none rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
          />
        </div>
      </form>
    </Modal>
  );
}

export function NotifyDetailModal({ notification, onClose }) {
  const info = notification ? getTypeInfo(notification.type) : null;
  const Icon = info ? info.icon : null;

  return (
    <Modal
      isOpen={!!notification}
      onClose={onClose}
      title={notification?.title || "Chi tiết thông báo"}
      description={
        notification
          ? `${info.label} • ${notification.createdAtLabel}`
          : undefined
      }
      maxWidth="max-w-lg"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-md bg-neutral-100 px-4 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
        >
          Đóng
        </button>
      }
    >
      {notification && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-md bg-neutral-50 px-4 py-3 dark:bg-neutral-800/50">
            <div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">Người gửi</p>
              <p className="mt-0.5 text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                {notification.senderName}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-semibold ${info.tone}`}
            >
              <Icon className="h-3.5 w-3.5" />
              {info.label}
            </span>
          </div>

          <div>
            <p className="mb-1 text-xs text-neutral-600 dark:text-neutral-400">Nội dung</p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
              {notification.content}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-md border border-neutral-100 px-4 py-2.5 text-xs text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
            <Bell className="h-3.5 w-3.5" />
            Đã đánh dấu là đã đọc
          </div>
        </div>
      )}
    </Modal>
  );
}
