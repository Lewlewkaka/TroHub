import React, { useState } from "react";
import { Search, X } from "lucide-react";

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
      
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-600 dark:text-gray-600" />

      
      <input
        type="text"
        value={searchValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full rounded-md border border-slate-200 dark:border-neutral-800 bg-gray-50/50 dark:bg-neutral-900/80 py-2 pl-10 ${
          searchValue ? "pr-9" : "pr-4"
        } text-sm text-gray-600 dark:text-slate-100 placeholder-gray-400 dark:placeholder-neutral-800 outline-none transition focus:border-neutral-800 focus:bg-white dark:focus:bg-neutral-900 focus:ring-1 focus:ring-slate-400/20 disabled:cursor-not-allowed disabled:opacity-60 ${inputClassName}`}
        {...props}
      />

      
      {Boolean(searchValue) && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full text-gray-600 dark:text-gray-400 hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-200 transition cursor-pointer"
          title="Xóa tìm kiếm"
          aria-label="Xóa tìm kiếm"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}