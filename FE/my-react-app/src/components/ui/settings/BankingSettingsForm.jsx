import { Save } from "lucide-react";

export default function BankingSettingsForm({
  bankInfo,
  setBankInfo,
  onSubmit,
  qrPreviewUrl,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="border-b border-gray-100 dark:border-neutral-800 pb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Tài khoản Ngân hàng nhận thanh toán (VietQR)
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Hệ thống sẽ dùng số tài khoản này để tạo mã QR động trên từng hóa đơn
          thu tiền
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Ngân hàng thụ hưởng
          </label>
          <select
            value={bankInfo.bankId}
            onChange={(e) =>
              setBankInfo({ ...bankInfo, bankId: e.target.value })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
          >
            <option value="MB">MBBank (Ngân hàng Quân Đội)</option>
            <option value="VCB">Vietcombank</option>
            <option value="TCB">Techcombank</option>
            <option value="ACB">ACB (Á Châu)</option>
            <option value="VPB">VPBank</option>
            <option value="TPB">TPBank</option>
            <option value="BIDV">BIDV</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Số tài khoản nhận tiền <span className="text-[#e06c75]">*</span>
          </label>
          <input
            type="text"
            required
            value={bankInfo.accountNo}
            onChange={(e) =>
              setBankInfo({ ...bankInfo, accountNo: e.target.value })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-mono font-bold text-[#61afef] outline-none focus:border-[#61afef]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
            Tên chủ tài khoản (In hoa không dấu){" "}
            <span className="text-[#e06c75]">*</span>
          </label>
          <input
            type="text"
            required
            value={bankInfo.accountName}
            onChange={(e) =>
              setBankInfo({
                ...bankInfo,
                accountName: e.target.value.toUpperCase(),
              })
            }
            className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-bold text-gray-900 dark:text-white outline-none focus:border-[#61afef]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
          Cú pháp nội dung chuyển khoản mẫu
        </label>
        <input
          type="text"
          value={bankInfo.qrTransferPrefix}
          onChange={(e) =>
            setBankInfo({ ...bankInfo, qrTransferPrefix: e.target.value })
          }
          className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
        />
        <span className="text-[11px] text-gray-600 dark:text-gray-400 mt-1 block">
          Ví dụ: Nếu nhập <b>TIEN TRO</b> thì hóa đơn phòng P.101 tháng 8 sẽ có
          nội dung <b>TIEN TRO P.101 2026-08</b>
        </span>
      </div>

      <div className="p-4 rounded-md bg-[#61afef]/10 border border-[#61afef]/30 flex flex-col sm:flex-row items-center gap-4">
        <img
          src={qrPreviewUrl}
          alt="VietQR Sample Preview"
          className="w-28 h-28 object-contain rounded-md bg-white p-1 border border-[#61afef]/30 shadow-sm"
        />
        <div className="text-xs text-[#61afef] space-y-1">
          <span className="font-bold text-sm block">
            Xem trước mã VietQR tự động
          </span>
          <p>
            Mã QR trên hóa đơn sẽ tự động liên kết với App ngân hàng của khách
            thuê, tự điền đúng STK và số tiền thanh toán.
          </p>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-neutral-800">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-neutral-800 transition dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Lưu thông tin ngân hàng
        </button>
      </div>
    </form>
  );
}
