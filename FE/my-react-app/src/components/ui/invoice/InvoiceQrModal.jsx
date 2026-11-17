import Modal from "../Modal";

export default function InvoiceQrModal({
  isOpen,
  onClose,
  invoice,
  bankConfig,
  qrUrl,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Mã QR Chuyển khoản VietQR"
      maxWidth="max-w-md"
    >
      {invoice && (
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="p-4 bg-white rounded-md border-2 border-[#61afef]/30 shadow-md">
            <img
              src={qrUrl}
              alt="VietQR Payment Code"
              className="w-56 h-56 object-contain rounded-md"
            />
          </div>

          <div className="space-y-1 text-xs text-gray-600 dark:text-gray-300 w-full bg-gray-50 dark:bg-neutral-800/60 p-3.5 rounded-md text-left">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Ngân hàng:</span>
              <b className="text-gray-900 dark:text-white">
                {bankConfig.bankName}
              </b>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Số tài khoản:</span>
              <b className="text-[#61afef] font-mono text-sm">
                {bankConfig.accountNo}
              </b>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Chủ tài khoản:</span>
              <b className="text-gray-900 dark:text-white">
                {bankConfig.accountName}
              </b>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Số tiền:</span>
              <b className="text-[#98c379] font-extrabold text-sm">
                {invoice.totalAmount.toLocaleString("vi-VN")} đ
              </b>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Nội dung chuyển khoản:</span>
              <b className="text-[#c678dd] font-mono">{`TIEN TRO ${invoice.room} ${invoice.month}`}</b>
            </div>
          </div>

          <p className="text-[11px] text-gray-600 dark:text-gray-400 leading-relaxed">
            Khách thuê mở App ngân hàng quét mã QR trên để hệ thống tự động điền
            đúng Số tài khoản, Số tiền và Nội dung.
          </p>
        </div>
      )}
    </Modal>
  );
}
