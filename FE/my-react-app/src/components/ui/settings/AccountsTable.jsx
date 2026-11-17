import { Trash2 } from "lucide-react";
import Badge from "../Badge";
import AddButton from "../Add_button";

export default function AccountsTable({
  accounts,
  onAdd,
  onDeleteAccount,
}) {
  return (
    <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 dark:border-neutral-800 pb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Quản lý Phân quyền & Nhân sự
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Thêm tài khoản quản lý chi nhánh hoặc nhân viên bảo vệ trông coi nhà
            trọ
          </p>
        </div>
        <AddButton onClick={onAdd}>Thêm tài khoản</AddButton>
      </div>

      <div className="rounded-md border border-gray-100 dark:border-neutral-800 overflow-x-auto">
        <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
          <thead>
            <tr className="border-b border-gray-100 dark:border-neutral-800 bg-gray-50/50 dark:bg-neutral-800/50 text-gray-600 dark:text-gray-400 font-semibold uppercase text-[11px]">
              <th className="py-3 px-4">Họ tên</th>
              <th className="py-3 px-3">Email đăng nhập</th>
              <th className="py-3 px-3">Vai trò</th>
              <th className="py-3 px-3">Chi nhánh phụ trách</th>
              <th className="py-3 pr-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {accounts.map((acc) => (
              <tr
                key={acc.id}
                className="hover:bg-gray-50/70 dark:hover:bg-neutral-800/50"
              >
                <td className="py-3.5 px-4 font-bold text-gray-900 dark:text-white">
                  {acc.name}
                </td>
                <td className="py-3.5 px-3 font-mono text-gray-600 dark:text-gray-400">
                  {acc.email}
                </td>
                <td className="py-3.5 px-3">
                  <Badge
                    variant={acc.role === "admin" ? "purple" : "info"}
                    size="xs"
                  >
                    {acc.roleName}
                  </Badge>
                </td>
                <td className="py-3.5 px-3 font-medium text-gray-700 dark:text-gray-300">
                  {acc.branch}
                </td>
                <td className="py-3.5 pr-4 text-right">
                  {acc.role !== "admin" && (
                    <button
                      type="button"
                      onClick={() => onDeleteAccount(acc.id)}
                      className="p-1.5 text-gray-600 dark:text-gray-400 hover:text-[#e06c75]/80 hover:bg-[#e06c75]/20 dark:hover:bg-neutral-800 rounded-md transition"
                      title="Xóa tài khoản"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
