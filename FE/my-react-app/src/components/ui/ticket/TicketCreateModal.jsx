import { Loader2, Send, AlertCircle } from "lucide-react";
import Modal from "../Modal";
import ImageUploader from "./ImageUploader";

export default function TicketCreateModal({
  isOpen,
  onClose,
  form,
  setForm,
  files,
  onFilesChange,
  isCreating,
  error,
  onSubmit,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Gửi yêu cầu hỗ trợ"
      description="Yêu cầu của bạn sẽ được gửi tới Ban quản trị Trọ Hub"
      maxWidth="max-w-lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isCreating}
            className="rounded-md px-4 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-neutral-800"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isCreating}
            className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
          >
            {isCreating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Gửi yêu cầu
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Tiêu đề <span className="text-[#e06c75]">*</span>
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="VD: Không đăng nhập được vào hệ thống"
            className="w-full rounded-md border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-[#61afef] focus:bg-white dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-200 dark:focus:bg-neutral-900"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
            Nội dung chi tiết
          </label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Mô tả chi tiết vấn đề bạn gặp phải..."
            className="w-full resize-none rounded-md border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm text-gray-700 outline-none transition focus:border-[#61afef] focus:bg-white dark:border-neutral-700 dark:bg-neutral-800 dark:text-gray-200 dark:focus:bg-neutral-900"
          />
        </div>

        <ImageUploader files={files} onChange={onFilesChange} />

        {error && (
          <div className="flex items-start gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-3 py-2 text-xs text-[#e06c75]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </Modal>
  );
}
