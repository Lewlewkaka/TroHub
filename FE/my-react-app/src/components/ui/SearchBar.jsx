import React, { useState } from "react";
import { Search, X } from "lucide-react";

/**
 * Component thanh tìm kiếm (SearchBar) tái sử dụng cho các trang và Header.
 * Hỗ trợ Controlled & Uncontrolled, phím Enter để tìm kiếm, Escape/nút X để xóa nhanh.
 *
 * @param {string} value - Giá trị ô tìm kiếm
 * @param {function} onChange - Callback khi thay đổi giá trị (nhận event hoặc event giả lập khi xóa)
 * @param {function} onSearch - Callback khi bấm Enter: (query) => void
 * @param {function} onClear - Callback riêng khi bấm xóa
 * @param {string} placeholder - Nội dung gợi ý
 * @param {string} className - Class của thẻ bọc ngoài (mặc định: "relative flex-1")
 * @param {string} inputClassName - Class bổ sung cho input
 * @param {boolean} disabled - Vô hiệu hóa input
 */
export default function SearchBar({
  value,
  onChange,
  onSearch,
  onClear,
  placeholder = "Tìm kiếm...",
  className = "relative flex-1",
  inputClassName = "",
  disabled = false,
  ...props
}) {
  const [internalValue, setInternalValue] = useState("");
  const isControlled = value !== undefined;
  const searchValue = isControlled ? value : internalValue;

  const handleChange = (e) => {
    if (!isControlled) {
      setInternalValue(e.target.value);
    }
    if (onChange) {
      onChange(e);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && onSearch) {
      e.preventDefault();
      onSearch(searchValue);
    }
    if (e.key === "Escape") {
      handleClear();
    }
  };

  const handleClear = () => {
    if (!isControlled) {
      setInternalValue("");
    }
    if (onClear) {
      onClear();
    }
    if (onChange) {
      onChange({ target: { value: "" } });
    }
  };

  return (
    <div className={className}>
      {/* Icon kính lúp */}
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-600" />

      {/* Ô nhập từ khóa */}
      <input
        type="text"
        value={searchValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full rounded-xl border border-slate-200 dark:border-neutral-800 bg-gray-50/50 dark:bg-neutral-900/80 py-2 pl-10 ${
          searchValue ? "pr-9" : "pr-4"
        } text-sm text-gray-500 dark:text-slate-100 placeholder-gray-400 dark:placeholder-neutral-800 outline-none transition focus:border-neutral-800 focus:bg-white dark:focus:bg-neutral-900 focus:ring-1 focus:ring-slate-400/20 disabled:cursor-not-allowed disabled:opacity-60 ${inputClassName}`}
        {...props}
      />

      {/* Nút Xóa nhanh khi có nội dung */}
      {Boolean(searchValue) && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-200 transition cursor-pointer"
          title="Xóa tìm kiếm"
          aria-label="Xóa tìm kiếm"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}