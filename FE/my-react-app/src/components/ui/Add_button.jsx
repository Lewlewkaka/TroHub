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
      className={`inline-flex items-center gap-2 rounded-md bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-neutral-900/20 hover:bg-neutral-800 transition active:scale-95 cursor-pointer dark:bg-neutral-400 dark:text-neutral-900 dark:hover:bg-white dark:shadow-neutral-100/10 ${className}`}
      {...props}
    >
      <Plus className="w-4 h-4" />
      {children || (type ? `Thêm ${type} mới` : "Thêm mới")}
    </button>
  );
}
