import { Lock, Unlock } from "lucide-react";
import Badge from "../Badge";

const STATUS_CONFIG = {
  ACTIVE: { text: "Đang hoạt động", variant: "success" },
  SUSPENDED: { text: "Tạm ngưng", variant: "warning" },
  BANNED: { text: "Đã khoá", variant: "danger" },
};

export default function AccountsTable({ accounts, onToggleStatus, canLock = false }) {
  return (
    <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="border-b border-gray-100 dark:border-neutral-800 pb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Tài khoản người thuê
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Khoá tài khoản khi khách đã trả phòng, mở khoá khi khách quay lại thuê
        </p>
      </div>

      <div className="rounded-md border border-gray-100 dark:border-neutral-800 overflow-x-auto">
        <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
          <thead>
            <tr className="border-b border-gray-100 dark:border-neutral-800 bg-gray-50/50 dark:bg-neutral-800/50 text-gray-600 dark:text-gray-400 font-semibold uppercase text-[11px]">
              <th className="py-3 px-4">Họ tên</th>
              <th className="py-3 px-3">Email / SĐT</th>
              <th className="py-3 px-3">Phòng đang thuê</th>
              <th className="py-3 px-3">Trạng thái</th>
              <th className="py-3 pr-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {accounts.map((account) => {
              const status = STATUS_CONFIG[account.status] || STATUS_CONFIG.ACTIVE;
              const isActive = account.status === "ACTIVE";

              return (
                <tr
                  key={account.id}
                  className="hover:bg-gray-50/70 dark:hover:bg-neutral-800/50"
                >
                  <td className="py-3.5 px-4 font-bold text-gray-900 dark:text-white">
                    {account.name}
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="block font-mono">{account.email}</span>
                    <span className="block text-[11px] text-gray-500 dark:text-neutral-400">
                      {account.phone}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="block font-semibold text-gray-700 dark:text-gray-200">
                      {account.roomName || "Chưa xếp phòng"}
                    </span>
                    <span className="block text-[11px] text-gray-500 dark:text-neutral-400">
                      {account.houseName || ""}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <Badge variant={status.variant} dot size="xs">
                      {status.text}
                    </Badge>
                  </td>
                  <td className="py-3.5 pr-4 text-right">
                    {canLock ? (
                      <button
                        type="button"
                        onClick={() => onToggleStatus(account)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                          isActive
                            ? "bg-[#e06c75]/10 text-[#e06c75] hover:bg-[#e06c75]/20"
                            : "bg-[#98c379]/10 text-[#2f7d32] hover:bg-[#98c379]/20 dark:text-[#98c379]"
                        }`}
                      >
                        {isActive ? (
                          <>
                            <Lock className="h-3.5 w-3.5" /> Khoá
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3.5 w-3.5" /> Mở khoá
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="text-[11px] text-gray-400 dark:text-neutral-600">—</span>
                    )}
                  </td>
                </tr>
              );
            })}

            {accounts.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="py-8 text-center text-gray-600 dark:text-gray-500"
                >
                  Chưa có tài khoản người thuê nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
