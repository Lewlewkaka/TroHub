import React from "react";
import { Mail, Phone, CheckCircle2, XCircle } from "lucide-react";

export default function PendingLandlordRow({ landlord, onApprove, onReject }) {
  return (
    <div className="group flex w-full items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white p-4 transition-all hover:border-gray-200 hover:bg-gray-50/70 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/50">
      {/* LEFT: Avatar + Info */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {/* Avatar chữ cái đầu */}
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-base font-bold text-blue-600 ring-1 ring-blue-500/20 dark:text-blue-400">
          {(landlord.name || "L").charAt(0).toUpperCase()}
        </div>

        {/* Text */}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
            {landlord.name}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500 dark:text-gray-400">
            <span className="inline-flex items-center gap-1">
              <Mail className="h-3 w-3" />
              <span className="max-w-[180px] truncate">{landlord.email}</span>
            </span>
            {landlord.phone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="h-3 w-3" />
                {landlord.phone}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT: Actions */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => onApprove?.(landlord.id, landlord.name)}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 transition hover:bg-emerald-500/20 hover:scale-105 dark:text-emerald-400"
          title="Duyệt"
        >
          <CheckCircle2 size={18} />
        </button>
        <button
          type="button"
          onClick={() => onReject?.(landlord.id, landlord.name)}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 transition hover:bg-rose-500/20 hover:scale-105 dark:text-rose-400"
          title="Từ chối"
        >
          <XCircle size={18} />
        </button>
      </div>
    </div>
  );
}