import React from "react";

export default function BookingSupportFooter({ supportPhone }) {
  return (
    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-3">
      <span>Bạn cần chúng tôi hỗ trợ?</span>
      <a
        href={`tel:${supportPhone}`}
        className="font-bold text-slate-800 dark:text-slate-200 hover:text-teal-600 dark:hover:text-[#56b6c2] transition"
      >
        {supportPhone}
      </a>
      <span>·</span>
      <a
        href={`https://zalo.me/${supportPhone}`}
        target="_blank"
        rel="noreferrer"
        className="font-bold text-teal-600 dark:text-[#56b6c2] hover:underline"
      >
        Nhắn Zalo
      </a>
    </div>
  );
}
