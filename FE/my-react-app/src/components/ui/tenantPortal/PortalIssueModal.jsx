import { AlertTriangle, CheckCircle2, Send } from "lucide-react";
import Modal from "../Modal";
import ImageUploader from "../ticket/ImageUploader";
import { ISSUE_TYPES } from "./issueTypes";

export default function PortalIssueModal({
  isOpen,
  onClose,
  issueType,
  onTypeChange,
  content,
  onContentChange,
  files,
  onFilesChange,
  isSent,
  onSubmit,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Báo sự cố / Góp ý"
      description="Gửi thông tin sự cố hoặc phản hồi tới chủ trọ"
      maxWidth="max-w-lg"
      bodyClassName="space-y-4 text-sm"
      footer={
        <div className="flex w-full items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="issue-form"
            disabled={isSent || !content.trim()}
            className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            {isSent ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Đã gửi thành công
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Gửi yêu cầu
              </>
            )}
          </button>
        </div>
      }
    >
      <form id="issue-form" onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Loại sự cố / Yêu cầu
          </label>
          <select
            value={issueType}
            onChange={(e) => onTypeChange(e.target.value)}
            className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-800 outline-none transition focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:focus:border-neutral-500"
          >
            {ISSUE_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            Mô tả chi tiết
          </label>
          <textarea
            rows={4}
            required
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            placeholder="Ví dụ: vòi hoa sen bị rò nước, điều hòa không mát..."
            className="w-full resize-none rounded-md border border-neutral-200 bg-white p-3 text-sm text-neutral-800 outline-none transition focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:focus:border-neutral-500"
          />
        </div>

        <ImageUploader files={files} onChange={onFilesChange} />

        <div className="flex items-start gap-2 rounded-md bg-neutral-50 p-3 text-[11px] leading-relaxed text-neutral-600 dark:bg-neutral-800/50 dark:text-neutral-400">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Sự cố nghiêm trọng ảnh hưởng an toàn, vui lòng gọi trực tiếp chủ trọ để
          được xử lý ngay.
        </div>
      </form>
    </Modal>
  );
}
