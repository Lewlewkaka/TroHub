import { useState } from "react";
import { ExternalLink, Image as ImageIcon } from "lucide-react";
import Modal from "./Modal";

export default function PaymentProofButton({
  url,
  label = "Xem ảnh minh chứng thanh toán",
  showText = false,
}) {
  const [open, setOpen] = useState(false);

  if (!url) return null;

  return (
    <>
      <button
        type="button"
        title={label}
        aria-label={label}
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
        className={`inline-flex cursor-pointer items-center justify-center rounded-md border border-[#61afef]/30 bg-[#61afef]/10 font-semibold text-[#61afef] transition hover:bg-[#61afef]/20 ${
          showText ? "h-8 gap-1.5 px-3 text-[11px]" : "h-7 w-7"
        }`}
      >
        <ImageIcon className="h-3.5 w-3.5" />
        {showText && <span>{label}</span>}
      </button>

      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Ảnh minh chứng thanh toán"
        description="Ảnh do khách thuê gửi kèm khi thanh toán"
        maxWidth="max-w-2xl"
        footer={
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Mở ảnh trong tab mới
          </a>
        }
      >
        <div className="flex items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 p-2 dark:border-neutral-800 dark:bg-neutral-950/40">
          <img
            src={url}
            alt="Ảnh minh chứng thanh toán"
            className="max-h-[65vh] w-auto max-w-full rounded object-contain"
          />
        </div>
      </Modal>
    </>
  );
}
