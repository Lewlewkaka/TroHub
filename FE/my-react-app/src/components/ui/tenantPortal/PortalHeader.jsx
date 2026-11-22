import { LogOut } from "lucide-react";

export default function PortalHeader({ tenantName, onLogout }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-600 dark:text-neutral-500">
          Thông tin cơ bản
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl dark:text-white">
          Xin chào, {tenantName}
        </h1>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Quản lý hợp đồng thuê và gửi yêu cầu hỗ trợ tới chủ trọ.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#98c379]/30 bg-[#98c379]/10 px-3 py-1.5 text-[11px] font-semibold text-[#98c379]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#98c379]" />
          Đang thuê
        </span>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Đăng xuất
        </button>
      </div>
    </header>
  );
}
