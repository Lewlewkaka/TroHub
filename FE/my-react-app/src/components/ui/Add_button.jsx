import React from "react";
import { Plus } from "lucide-react";

export default function AddButton({
  type,
  onClick,
  children,
  className = "",
  ...props
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white shadow-md  hover:bg-neutral-800 transition active:scale-95 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 dark:bg-neutral-800 dark:text-neutral-100 dark:border dark:border-neutral-700 dark:shadow-none dark:hover:bg-neutral-700 ${className}`}
      {...props}
    >
      <Plus className="w-4 h-4" />
      {children || (type ? `Thêm ${type} mới` : "Thêm mới")}
    </button>
  );
}
